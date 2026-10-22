#!/usr/bin/env node
/**
 * Integration tests for the Postgres-backed webhook ledger and tier store
 * against the DEVELOPMENT database: real transactions, real unique-index
 * blocking, real advisory locks and real rollback. Every row uses a unique
 * per-run namespace and is deleted afterwards. Refuses to run with
 * NODE_ENV=production.
 *
 * Run:  node --import tsx --test-force-exit tests/stripe-webhook-ledger.db.test.mjs
 *       (--test-force-exit: server/db.ts keeps monitoring timers alive)
 */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run DB ledger test with NODE_ENV=production');
  process.exit(1);
}

const { db, pool } = await import('../server/db.ts');
const { stripeEvents, users } = await import('../shared/schema.ts');
const { like, eq, or } = await import('drizzle-orm');
const { createDbWebhookLedger, ledgerKey } = await import('../server/stripe/webhook-ledger.ts');
const { createSubscriptionTierWebhookHandler, createDbTierStore } = await import('../server/stripe/subscription-tier-webhook.ts');
const { loadPriceConfig } = await import('../server/stripe/price-config.ts');
const { installBodyParsers } = await import('../server/body-parsers.ts');
const { fakeStripe, PRICES, subscription, eventPayload, sign, withServer, deferred } = await import('./helpers/stripe-fakes.mjs');

const RUN = `${process.pid}x${Date.now()}`;
const ENDPOINT = `test-ledger-${RUN}`;
const SUB = `sub_dbtest_${RUN}`;
const CUS = `cus_dbtest_${RUN}`;
const USER = `dbtest-user-${RUN}`;
const ledger = createDbWebhookLedger(db);
const t0 = Math.floor(Date.now() / 1000);
const ev = (id, type = 'customer.subscription.updated') => ({
  id, type, created: t0, object: 'event', data: { object: { id: SUB, customer: CUS, status: 'active' } },
});
const claimEntry = (id) => ({ endpoint: ENDPOINT, event: ev(id), subscriptionId: SUB, customerId: CUS });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const origLog = console.log; console.log = () => {};
const origErr = console.error; console.error = () => {};

await db.insert(users).values({ id: USER, subscriptionTier: 'free', stripeCustomerId: CUS, stripeSubscriptionId: SUB });

after(async () => {
  await db.delete(stripeEvents).where(or(
    like(stripeEvents.stripeEventId, `${ENDPOINT}:%`),
    like(stripeEvents.stripeEventId, `state:${ENDPOINT}:%`),
    like(stripeEvents.stripeEventId, `tier-sync:evt_db_${RUN}%`),
    eq(stripeEvents.stripeEventId, `state:tier-sync:${SUB}`),
  ));
  await db.delete(users).where(eq(users.id, USER));
  console.log = origLog; console.error = origErr;
  await pool.end();
});

test('claim + complete are durable and deduplicated per endpoint', async () => {
  assert.equal(await ledger.isCompleted(ENDPOINT, 'evt_a'), false);
  const claimed = await ledger.transaction(async (tx) => {
    const ok = await tx.claim(claimEntry('evt_a'));
    await tx.complete(ENDPOINT, 'evt_a', { status: 'granted', userId: USER, customerId: CUS });
    return ok;
  });
  assert.equal(claimed, true);
  assert.equal(await ledger.isCompleted(ENDPOINT, 'evt_a'), true);
  assert.equal(await ledger.isCompleted(`${ENDPOINT}-other`, 'evt_a'), false, 'namespaced per endpoint');
  assert.equal(await ledger.transaction((tx) => tx.claim(claimEntry('evt_a'))), false, 'second claim is a duplicate');
  const rows = await db.select().from(stripeEvents).where(eq(stripeEvents.stripeEventId, ledgerKey(ENDPOINT, 'evt_a')));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, 'granted');
  assert.equal(rows[0].userId, USER);
});

test('a failure after the claim rolls back the claim and the entitlement write', async () => {
  const store = createDbTierStore();
  await assert.rejects(ledger.transaction(async (tx) => {
    await tx.claim(claimEntry('evt_rb'));
    await store.updateUser(tx.db, USER, { subscriptionTier: 'publisher' });
    await tx.putState(ENDPOINT, SUB, { snapshotAt: new Date(), status: 'active', customerId: CUS, data: { x: 1 } });
    throw new Error('boom');
  }), /boom/);
  assert.equal(await ledger.isCompleted(ENDPOINT, 'evt_rb'), false);
  const [u] = await db.select({ tier: users.subscriptionTier }).from(users).where(eq(users.id, USER));
  assert.equal(u.tier, 'free');
  assert.equal(await ledger.transaction((tx) => tx.getState(ENDPOINT, SUB)), null);
});

test('concurrent claim of the same event waits for the first transaction: conflict if it commits', async () => {
  const firstClaimed = deferred();
  const releaseFirst = deferred();
  const first = ledger.transaction(async (tx) => {
    const ok = await tx.claim(claimEntry('evt_c1'));
    firstClaimed.resolve();
    await releaseFirst.promise;
    return ok;
  });
  await firstClaimed.promise;
  let secondDone = false;
  const second = ledger.transaction((tx) => tx.claim(claimEntry('evt_c1'))).then((r) => { secondDone = true; return r; });
  await sleep(300);
  assert.equal(secondDone, false, 'second claim blocks on the unique index while the first is open');
  releaseFirst.resolve();
  assert.equal(await first, true);
  assert.equal(await second, false);
});

test('concurrent claim succeeds if the first transaction rolls back (retry semantics)', async () => {
  const firstClaimed = deferred();
  const releaseFirst = deferred();
  const first = ledger.transaction(async (tx) => {
    await tx.claim(claimEntry('evt_c2'));
    firstClaimed.resolve();
    await releaseFirst.promise;
    throw new Error('effect failed');
  });
  await firstClaimed.promise;
  const second = ledger.transaction((tx) => tx.claim(claimEntry('evt_c2')));
  await sleep(100);
  releaseFirst.resolve();
  await assert.rejects(first, /effect failed/);
  assert.equal(await second, true);
});

test('advisory lock serializes transactions for the same key and not for others', async () => {
  const order = [];
  const held = deferred();
  const release = deferred();
  const a = ledger.transaction(async (tx) => {
    await tx.lock(`${ENDPOINT}:customer:${CUS}`);
    held.resolve();
    await release.promise;
    order.push('a-done');
  });
  await held.promise;
  const b = ledger.transaction(async (tx) => { await tx.lock(`${ENDPOINT}:customer:${CUS}`); order.push('b-locked'); });
  const other = ledger.transaction(async (tx) => { await tx.lock(`${ENDPOINT}:customer:cus_other`); order.push('other-locked'); });
  await other;
  await sleep(200);
  assert.deepEqual(order, ['other-locked'], 'same-key lock is still waiting');
  release.resolve();
  await Promise.all([a, b]);
  assert.deepEqual(order, ['other-locked', 'a-done', 'b-locked']);
});

test('subscription state round-trips with millisecond precision and upserts', async () => {
  const at1 = await ledger.now();
  assert.ok(Math.abs(at1.getTime() - Date.now()) < 60_000, 'database clock is sane');
  await ledger.transaction((tx) => tx.putState(ENDPOINT, SUB, { snapshotAt: at1, status: 'active', customerId: CUS, data: { lastAppliedTier: 'author' } }));
  const at2 = new Date(at1.getTime() + 1);
  await ledger.transaction((tx) => tx.putState(ENDPOINT, SUB, { snapshotAt: at2, status: 'canceled', customerId: CUS, data: { lastAppliedTier: null } }));
  const s = await ledger.transaction((tx) => tx.getState(ENDPOINT, SUB));
  assert.equal(s.snapshotAt.getTime(), at2.getTime());
  assert.equal(s.status, 'canceled');
  assert.deepEqual(s.data, { lastAppliedTier: null });
});

test('end to end on Postgres: five concurrent duplicate deliveries grant the tier once', async () => {
  const SECRET = 'whsec_db_test';
  const stripe = fakeStripe({ [SUB]: subscription({ id: SUB, customer: CUS, price: PRICES.STRIPE_PRICE_AUTHOR_MONTHLY }) });
  const gate = deferred();
  let waiting = 0;
  stripe.hooks.beforeRetrieve = async () => { waiting++; await gate.promise; };
  const app = express();
  installBodyParsers(app);
  app.post('/api/stripe-webhook', createSubscriptionTierWebhookHandler({
    stripe, getWebhookSecret: () => SECRET, ledger, store: createDbTierStore(), getPriceConfig: () => loadPriceConfig(PRICES),
  }));
  const payload = eventPayload({ id: `evt_db_${RUN}`, object: stripe.subs.get(SUB) });
  const results = await withServer(app, async (base) => {
    const all = Promise.all(Array.from({ length: 5 }, () => fetch(`${base}/api/stripe-webhook`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Stripe-Signature': sign(payload, { secret: SECRET }) }, body: payload,
    }).then(async (r) => ({ status: r.status, body: await r.json() }))));
    while (waiting < 5) await sleep(5);
    gate.resolve();
    return all;
  });
  assert.deepEqual(results.map((r) => r.status), [200, 200, 200, 200, 200]);
  assert.equal(results.filter((r) => r.body.duplicate).length, 4);
  const [u] = await db.select({ tier: users.subscriptionTier }).from(users).where(eq(users.id, USER));
  assert.equal(u.tier, 'author');
  const rows = await db.select().from(stripeEvents).where(eq(stripeEvents.stripeEventId, `tier-sync:evt_db_${RUN}`));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, 'granted');
  const state = await ledger.transaction((tx) => tx.getState('tier-sync', SUB));
  assert.deepEqual(state.data, { userId: USER, lastAppliedTier: 'author', baselineTier: 'free' });
});
