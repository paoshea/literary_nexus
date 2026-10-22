#!/usr/bin/env node
/**
 * Integration test for the stripe_events-backed webhook ledger against the
 * DEVELOPMENT database. Uses a unique endpoint namespace and deletes its own
 * rows afterwards. Refuses to run with NODE_ENV=production.
 *
 * Run:  node --import tsx --test-force-exit tests/stripe-webhook-ledger.db.test.mjs
 *       (--test-force-exit: server/db.ts keeps monitoring timers alive)
 */
import { test, after } from 'node:test';
import assert from 'node:assert/strict';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run DB ledger test with NODE_ENV=production');
  process.exit(1);
}

const { db, pool } = await import('../server/db.ts');
const { stripeEvents } = await import('../shared/schema.ts');
const { like } = await import('drizzle-orm');
const { createDbWebhookLedger, ledgerKey } = await import('../server/stripe/webhook-ledger.ts');

const ENDPOINT = `test-ledger-${process.pid}-${Date.now()}`;
const ledger = createDbWebhookLedger(db);
const t0 = Math.floor(Date.now() / 1000);
const ev = (id, created, type = 'customer.subscription.updated') => ({
  id, type, created, object: 'event', data: { object: { id: 'sub_ledger_test', status: 'active' } },
});

after(async () => {
  await db.delete(stripeEvents).where(like(stripeEvents.stripeEventId, `${ENDPOINT}:%`));
  await pool.end();
});

test('records, deduplicates and orders events durably', async () => {
  assert.equal(await ledger.hasProcessed(ENDPOINT, 'evt_a'), false);

  await ledger.record({ endpoint: ENDPOINT, event: ev('evt_a', t0), subscriptionId: 'sub_ledger_test', customerId: null, userId: null, status: 'active' });
  assert.equal(await ledger.hasProcessed(ENDPOINT, 'evt_a'), true);
  assert.equal(await ledger.hasProcessed(`${ENDPOINT}-other`, 'evt_a'), false, 'namespaced per endpoint');

  // insert-if-absent: a second record of the same event is a no-op, not an error
  await ledger.record({ endpoint: ENDPOINT, event: ev('evt_a', t0), subscriptionId: 'sub_ledger_test', customerId: null, userId: null, status: 'active' });
  const rows = await db.select().from(stripeEvents).where(like(stripeEvents.stripeEventId, `${ENDPOINT}:%`));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].stripeEventId, ledgerKey(ENDPOINT, 'evt_a'));

  assert.equal(await ledger.hasNewerSubscriptionEvent(ENDPOINT, 'sub_ledger_test', new Date((t0 - 60) * 1000)), true);
  assert.equal(await ledger.hasNewerSubscriptionEvent(ENDPOINT, 'sub_ledger_test', new Date(t0 * 1000)), false, 'same second is not "newer"');
  assert.equal(await ledger.hasNewerSubscriptionEvent(ENDPOINT, 'sub_ledger_test', new Date((t0 + 60) * 1000)), false);
  assert.equal(await ledger.hasNewerSubscriptionEvent(ENDPOINT, 'sub_other', new Date((t0 - 60) * 1000)), false);
  assert.equal(await ledger.hasNewerSubscriptionEvent(`${ENDPOINT}-other`, 'sub_ledger_test', new Date((t0 - 60) * 1000)), false);
});
