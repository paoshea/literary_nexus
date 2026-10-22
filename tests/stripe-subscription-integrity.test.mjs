#!/usr/bin/env node
/**
 * Stripe subscription integrity: price-to-tier mapping, entitlement rules,
 * transactional webhook processing, concurrency and ordering.
 *
 * No network, database or live Stripe calls: events are signed locally,
 * Stripe's subscription API and the ledger are in-memory fakes with the
 * same transactional semantics (see tests/helpers/stripe-fakes.mjs).
 * The Postgres implementation is covered by tests/stripe-webhook-ledger.db.test.mjs.
 *
 * Run:  node --import tsx tests/stripe-subscription-integrity.test.mjs
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

const { installBodyParsers } = await import('../server/body-parsers.ts');
const priceCfg = await import('../server/stripe/price-config.ts');
const tierMod = await import('../server/stripe/subscription-tier-webhook.ts');
const { createOrgBillingWebhookHandler } = await import('../server/stripe/org-billing-webhook.ts');
const {
  memoryLedger, fakeTierStore, fakeOrgStore, fakeStripe, PRICES, subscription, eventPayload, sign, withServer, deferred,
} = await import('./helpers/stripe-fakes.mjs');

const { loadPriceConfig, getCheckoutPriceId, resolvePrice, assertCheckoutPrice, describePriceConfig, PriceConfigError, PAID_TIERS } = priceCfg;
const { createSubscriptionTierWebhookHandler, createTierSync, decideTierChange } = tierMod;

const SECRET = 'whsec_test_integrity';
const config = loadPriceConfig(PRICES);
const P = {
  readerM: PRICES.STRIPE_PRICE_READER_MONTHLY,
  authorM: PRICES.STRIPE_PRICE_AUTHOR_MONTHLY,
  authorY: PRICES.STRIPE_PRICE_AUTHOR_YEARLY,
  publisherM: PRICES.STRIPE_PRICE_PUBLISHER_MONTHLY,
  publisherY: PRICES.STRIPE_PRICE_PUBLISHER_YEARLY,
};

// Silence pipeline logs.
const origLog = console.log; const origWarn = console.warn; const origErr = console.error;
console.log = () => {}; console.warn = () => {}; console.error = () => {};
process.on('exit', () => { console.log = origLog; console.warn = origWarn; console.error = origErr; });

/** A tier-sync endpoint wired to fakes; returns helpers to deliver events. */
function harness({ users, subs = { sub_123: subscription() }, priceConfig = config } = {}) {
  const stripe = fakeStripe(subs);
  const store = fakeTierStore(users ?? [{ id: 'user_1', stripeCustomerId: 'cus_123', stripeSubscriptionId: 'sub_123' }]);
  const ledger = memoryLedger();
  let currentConfig = priceConfig;
  const handler = createSubscriptionTierWebhookHandler({
    stripe, getWebhookSecret: () => SECRET, ledger, store, getPriceConfig: () => currentConfig,
  });
  const app = express();
  installBodyParsers(app);
  app.post('/api/stripe-webhook', handler);
  let seq = 0;
  const h = {
    stripe, store, ledger, app,
    setPriceConfig(c) { currentConfig = c; },
    event({ id = `evt_${++seq}`, type = 'customer.subscription.updated', created, sub = 'sub_123', object } = {}) {
      return eventPayload({ id, type, created, object: object ?? { ...structuredClone(stripe.subs.get(sub) ?? { id: sub, customer: 'cus_123' }) } });
    },
    async deliver(base, payload) {
      const r = await fetch(`${base}/api/stripe-webhook`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Stripe-Signature': sign(payload, { secret: SECRET }) }, body: payload,
      });
      return { status: r.status, body: await r.json() };
    },
    setSub(id, patch) { stripe.subs.set(id, { ...(stripe.subs.get(id) ?? subscription({ id })), ...patch }); },
    rowStatus(eventId) { return ledger.rows.get(`tier-sync:${eventId}`)?.status; },
  };
  return h;
}

const run = (h, fn) => withServer(h.app, fn);

// ---------------------------------------------------------------------------
describe('price-to-tier mapping (shared by checkout and webhooks)', () => {
  test('monthly and annual prices map to exactly one tier and cycle', () => {
    assert.equal(config.bySlot.size, 8);
    assert.deepEqual(config.errors, []);
    assert.deepEqual(resolvePrice(P.authorM, config), { tier: 'author', cycle: 'monthly', envVar: 'STRIPE_PRICE_AUTHOR_MONTHLY' });
    assert.deepEqual(resolvePrice(P.authorY, config), { tier: 'author', cycle: 'yearly', envVar: 'STRIPE_PRICE_AUTHOR_YEARLY' });
    assert.equal(resolvePrice(P.publisherY, config).tier, 'publisher');
  });

  test('checkout and webhook round-trip for every tier and cycle; "annual" is an alias of yearly', () => {
    for (const tier of PAID_TIERS) {
      for (const cycle of ['monthly', 'yearly', 'annual']) {
        const price = getCheckoutPriceId(tier, cycle, config);
        const slot = resolvePrice(price, config);
        assert.equal(slot.tier, tier, `${tier}/${cycle}`);
        assert.equal(slot.cycle, cycle === 'annual' ? 'yearly' : cycle);
      }
    }
    assert.equal(getCheckoutPriceId('author', undefined, config), P.authorM, 'cycle defaults to monthly');
  });

  test('unset prices: checkout refuses instead of using a placeholder', () => {
    const empty = loadPriceConfig({});
    assert.equal(empty.bySlot.size, 0);
    assert.equal(empty.missing.length, 8);
    assert.throws(() => getCheckoutPriceId('author', 'monthly', empty), (e) => e instanceof PriceConfigError && e.code === 'PRICE_NOT_CONFIGURED');
  });

  test('unknown tiers and cycles are rejected; there is no default tier', () => {
    assert.throws(() => getCheckoutPriceId('premium', 'monthly', config), (e) => e.code === 'UNKNOWN_TIER');
    assert.throws(() => getCheckoutPriceId('free', 'monthly', config), (e) => e.code === 'UNKNOWN_TIER');
    assert.throws(() => getCheckoutPriceId(undefined, 'monthly', config), (e) => e.code === 'UNKNOWN_TIER');
    assert.throws(() => getCheckoutPriceId('author', 'weekly', config), (e) => e.code === 'INVALID_CYCLE');
  });

  test('old placeholder IDs and malformed values are not accepted as configuration', () => {
    const c = loadPriceConfig({ STRIPE_PRICE_AUTHOR_MONTHLY: 'price_author_monthly', STRIPE_PRICE_READER_MONTHLY: 'prod_123abcdefgh' });
    assert.equal(c.bySlot.size, 0);
    assert.equal(c.errors.length, 2);
    assert.equal(resolvePrice('price_author_monthly', c), null);
    assert.equal(resolvePrice('price_author_monthly', config), null, 'placeholders never map, even with a full config');
  });

  test('one price configured for two plans is ambiguous and maps to neither', () => {
    const c = loadPriceConfig({ ...PRICES, STRIPE_PRICE_PUBLISHER_MONTHLY: P.authorM });
    assert.equal(resolvePrice(P.authorM, c), null);
    assert.throws(() => getCheckoutPriceId('author', 'monthly', c), (e) => e.code === 'PRICE_NOT_CONFIGURED');
    assert.throws(() => getCheckoutPriceId('publisher', 'monthly', c), (e) => e.code === 'PRICE_NOT_CONFIGURED');
    assert.equal(c.errors.length, 2);
  });

  test('plan-table checkout guard only accepts mapped prices', () => {
    assert.equal(assertCheckoutPrice(P.readerM, config).tier, 'reader');
    for (const bad of ['price_reader_pro_monthly', 'price_default_monthly', null, undefined, '']) {
      assert.throws(() => assertCheckoutPrice(bad, config), (e) => e.code === 'UNKNOWN_PRICE', String(bad));
    }
  });

  test('startup summary names variables only, never values', () => {
    const summary = describePriceConfig(loadPriceConfig({ STRIPE_PRICE_AUTHOR_MONTHLY: P.authorM, STRIPE_PRICE_READER_MONTHLY: 'oops' }));
    assert.match(summary, /^1\/8 Stripe plan prices configured/);
    assert.match(summary, /STRIPE_PRICE_READER_MONTHLY is not a Stripe price ID/);
    assert.doesNotMatch(summary, new RegExp(P.authorM));
  });

  test('server checkout code uses the shared mapping; placeholder mappings are gone', async () => {
    const fs = await import('node:fs');
    const routes = fs.readFileSync('server/routes.ts', 'utf8');
    assert.doesNotMatch(routes, /function getTierFromPriceId/);
    assert.doesNotMatch(routes, /'price_(reader|author|self_publisher|publisher)_(monthly|yearly)'/);
    assert.doesNotMatch(routes, /price_default_monthly/);
    assert.match(routes, /return getCheckoutPriceId\(tier, cycle\)/);
  });
});

// ---------------------------------------------------------------------------
describe('webhook: unknown or missing prices', () => {
  test('active subscription on an unconfigured price: 500, tier unchanged, not recorded; retry succeeds once configured', async () => {
    const h = harness({ priceConfig: loadPriceConfig({}) });
    const payload = h.event({ id: 'evt_unknown' });
    await run(h, async (base) => {
      const r = await h.deliver(base, payload);
      assert.equal(r.status, 500);
      assert.equal(h.store.tier('user_1'), 'free');
      assert.equal(h.ledger.rows.size, 0);
      h.setPriceConfig(config);
      assert.equal((await h.deliver(base, payload)).status, 200);
    });
    assert.equal(h.store.tier('user_1'), 'author');
  });

  test('a paid subscriber is never downgraded to free because of an unknown price', async () => {
    const h = harness();
    await run(h, async (base) => {
      assert.equal((await h.deliver(base, h.event())).status, 200);
      h.setSub('sub_123', { items: { data: [{ price: { id: 'price_1SomethingNew0' } }] } });
      assert.equal((await h.deliver(base, h.event())).status, 500);
    });
    assert.equal(h.store.tier('user_1'), 'author');
  });

  test('an item set spanning two tiers is rejected as ambiguous', async () => {
    const h = harness({ subs: { sub_123: subscription({ price: [P.authorM, P.publisherM] }) } });
    await run(h, async (base) => {
      assert.equal((await h.deliver(base, h.event())).status, 500);
    });
    assert.equal(h.store.tier('user_1'), 'free');
  });

  test('a monthly-to-annual switch within the same tier keeps the tier', async () => {
    const h = harness();
    await run(h, async (base) => {
      await h.deliver(base, h.event());
      h.setSub('sub_123', { items: { data: [{ price: { id: P.authorY } }] } });
      const r = await h.deliver(base, h.event({ id: 'evt_annual' }));
      assert.equal(r.status, 200);
    });
    assert.equal(h.store.tier('user_1'), 'author');
    assert.equal(h.rowStatus('evt_annual'), 'unchanged');
  });
});

// ---------------------------------------------------------------------------
describe('entitlement rules: ownership, manual and protected entitlements', () => {
  const base = { stripeCustomerId: 'cus_123', stripeSubscriptionId: 'sub_123' };
  const decide = (user, sub = subscription(), stateData = null) =>
    decideTierChange({ candidates: user ? [{ subscriptionTier: 'free', lifetimeMembership: false, isFoundingMember: false, isFoundingAuthor: false, isFoundingReader: false, platformRole: 'user', ...base, ...user }] : [], subscription: sub, stateData, config });

  test('customer with no matching user: no change', async () => {
    const h = harness({ users: [{ id: 'user_1', stripeCustomerId: 'cus_other', stripeSubscriptionId: 'sub_123' }] });
    await run(h, async (b) => assert.equal((await h.deliver(b, h.event({ id: 'evt_x' }))).status, 200));
    assert.deepEqual(h.store.writes, []);
    assert.equal(h.rowStatus('evt_x'), 'no_user_for_customer');
  });

  test('user linked to a different subscription: no change', async () => {
    const h = harness({ users: [{ id: 'user_1', stripeCustomerId: 'cus_123', stripeSubscriptionId: 'sub_other' }] });
    await run(h, async (b) => assert.equal((await h.deliver(b, h.event({ id: 'evt_x' }))).status, 200));
    assert.deepEqual(h.store.writes, []);
    assert.equal(h.rowStatus('evt_x'), 'subscription_not_linked_to_user');
  });

  test('metadata naming a different user does not link', () => {
    const d = decide({ id: 'user_1', stripeSubscriptionId: null }, subscription({ metadata: { userId: 'user_2' } }));
    assert.equal(d.action, 'none');
    assert.equal(d.reason, 'subscription_not_linked_to_user');
  });

  test('metadata naming the user links an unlinked subscription and records the link', async () => {
    const h = harness({
      users: [{ id: 'user_1', stripeCustomerId: 'cus_123', stripeSubscriptionId: null }],
      subs: { sub_123: subscription({ metadata: { userId: 'user_1' } }) },
    });
    await run(h, async (b) => assert.equal((await h.deliver(b, h.event())).status, 200));
    assert.deepEqual(h.store.writes, [['user_1', { subscriptionTier: 'author', stripeSubscriptionId: 'sub_123' }]]);
  });

  test('customer shared by two users is ambiguous: no change', () => {
    const d = decideTierChange({
      candidates: [{ id: 'a', ...base, subscriptionTier: 'free' }, { id: 'b', ...base, subscriptionTier: 'free' }],
      subscription: subscription(), stateData: null, config,
    });
    assert.equal(d.reason, 'customer_matches_multiple_users');
  });

  test('a manually assigned higher tier is never lowered by a purchase', () => {
    const d = decide({ id: 'u', subscriptionTier: 'publisher' });
    assert.equal(d.action, 'none');
    assert.equal(d.reason, 'higher_existing_entitlement_preserved');
  });

  test('a manual tier is restored, not reset to free, when the upgrade that replaced it ends', async () => {
    const h = harness({ users: [{ id: 'user_1', ...base, subscriptionTier: 'reader' }] });
    await run(h, async (b) => {
      await h.deliver(b, h.event());
      assert.equal(h.store.tier('user_1'), 'author');
      h.setSub('sub_123', { status: 'canceled' });
      await h.deliver(b, h.event({ type: 'customer.subscription.deleted' }));
    });
    assert.equal(h.store.tier('user_1'), 'reader');
  });

  test('a manual paid tier with an inactive Stripe subscription is left alone', async () => {
    const h = harness({ users: [{ id: 'user_1', ...base, subscriptionTier: 'author' }], subs: { sub_123: subscription({ status: 'canceled' }) } });
    await run(h, async (b) => assert.equal((await h.deliver(b, h.event({ id: 'evt_c', type: 'customer.subscription.deleted' }))).status, 200));
    assert.equal(h.store.tier('user_1'), 'author');
    assert.equal(h.rowStatus('evt_c'), 'not_stripe_managed');
  });

  test('a tier changed by an admin after Stripe granted it is not revoked by Stripe', async () => {
    const h = harness();
    await run(h, async (b) => {
      await h.deliver(b, h.event());
      h.store.users.get('user_1').subscriptionTier = 'publisher'; // manual change
      h.setSub('sub_123', { status: 'canceled' });
      await h.deliver(b, h.event({ type: 'customer.subscription.deleted' }));
    });
    assert.equal(h.store.tier('user_1'), 'publisher');
  });

  for (const [label, user] of [
    ['lifetime membership', { lifetimeMembership: true, subscriptionTier: 'author' }],
    ['lifetime tier', { subscriptionTier: 'lifetime' }],
    ['founding member', { isFoundingMember: true, subscriptionTier: 'reader' }],
    ['founding author', { isFoundingAuthor: true, subscriptionTier: 'author' }],
    ['founding reader', { isFoundingReader: true, subscriptionTier: 'free' }],
    ['platform owner', { platformRole: 'platform_owner', subscriptionTier: 'platform_owner' }],
  ]) {
    test(`${label}: never changed by Stripe, on grant or cancel`, async () => {
      const h = harness({ users: [{ id: 'user_1', ...base, ...user }] });
      await run(h, async (b) => {
        assert.equal((await h.deliver(b, h.event({ id: 'evt_g' }))).status, 200);
        h.setSub('sub_123', { status: 'canceled' });
        assert.equal((await h.deliver(b, h.event({ id: 'evt_d', type: 'customer.subscription.deleted' }))).status, 200);
      });
      assert.deepEqual(h.store.writes, []);
      assert.equal(h.store.tier('user_1'), user.subscriptionTier);
      assert.equal(h.rowStatus('evt_g'), 'protected_entitlement');
    });
  }

  test('protected users are rejected before an unknown price can fail the event', () => {
    const d = decideTierChange({
      candidates: [{ id: 'u', ...base, lifetimeMembership: true, subscriptionTier: 'author' }],
      subscription: subscription({ price: 'price_1NotConfigured0' }), stateData: null, config,
    });
    assert.equal(d.reason, 'protected_entitlement');
  });
});

// ---------------------------------------------------------------------------
describe('concurrency, ordering and authoritative state', () => {
  test('concurrent duplicate deliveries apply the change exactly once', async () => {
    const h = harness();
    // Hold every Stripe read until all five requests are past the fast-path
    // duplicate check, so they genuinely race for the claim.
    const gate = deferred();
    let waiting = 0;
    h.stripe.hooks.beforeRetrieve = async () => { waiting++; await gate.promise; };
    const payload = h.event({ id: 'evt_race' });
    await run(h, async (b) => {
      const all = Promise.all(Array.from({ length: 5 }, () => h.deliver(b, payload)));
      while (waiting < 5) await new Promise((r) => setTimeout(r, 5));
      gate.resolve();
      const results = await all;
      assert.deepEqual(results.map((r) => r.status), [200, 200, 200, 200, 200]);
      assert.equal(results.filter((r) => r.body.duplicate).length, 4);
    });
    assert.equal(h.store.writes.length, 1);
    assert.equal(h.ledger.rows.size, 1);
  });

  test('concurrent distinct events for one customer are serialized by the lock', async () => {
    const h = harness();
    await run(h, async (b) => {
      const results = await Promise.all(['evt_p1', 'evt_p2', 'evt_p3'].map((id) => h.deliver(b, h.event({ id }))));
      assert.ok(results.every((r) => r.status === 200));
    });
    assert.equal(h.store.writes.length, 1, 'same state applied once; others are "unchanged"');
    assert.equal(h.ledger.log.filter((l) => l === 'lock:tier-sync:customer:cus_123').length, 3);
  });

  test('out-of-order delivery: an older event cannot restore an older state', async () => {
    const h = harness();
    const t = Math.floor(Date.now() / 1000);
    const olderPayload = h.event({ id: 'evt_old', created: t - 120 }); // carries author
    await run(h, async (b) => {
      h.setSub('sub_123', { items: { data: [{ price: { id: P.publisherM } }] } });
      assert.equal((await h.deliver(b, h.event({ id: 'evt_new', created: t }))).status, 200);
      assert.equal(h.store.tier('user_1'), 'publisher');
      assert.equal((await h.deliver(b, olderPayload)).status, 200);
    });
    assert.equal(h.store.tier('user_1'), 'publisher');
    assert.deepEqual(h.store.writes.map(([, p]) => p.subscriptionTier), ['publisher']);
  });

  test('a snapshot fetched earlier but committed later is skipped as stale', async () => {
    const h = harness();
    const releaseFirst = deferred();
    let calls = 0;
    h.stripe.hooks.beforeRetrieve = async () => { if (++calls === 1) await releaseFirst.promise; };
    await run(h, async (b) => {
      // A reads "author" and is held; then Stripe changes to publisher and B applies it.
      const a = h.deliver(b, h.event({ id: 'evt_A' }));
      while (calls < 1) await new Promise((r) => setTimeout(r, 5));
      h.setSub('sub_123', { items: { data: [{ price: { id: P.publisherM } }] } });
      assert.equal((await h.deliver(b, h.event({ id: 'evt_B' }))).status, 200);
      releaseFirst.resolve();
      const ra = await a;
      assert.equal(ra.status, 200);
      assert.equal(ra.body.stale, true);
    });
    assert.equal(h.store.tier('user_1'), 'publisher');
    assert.equal(h.rowStatus('evt_A'), 'stale_skipped');
  });

  test('same-second events converge on Stripe\'s current state in either delivery order', async () => {
    for (const order of [['evt_s1', 'evt_s2'], ['evt_s2', 'evt_s1']]) {
      const h = harness();
      const t = Math.floor(Date.now() / 1000);
      const payloads = {
        evt_s1: h.event({ id: 'evt_s1', created: t }), // payload: author
        evt_s2: eventPayload({ id: 'evt_s2', created: t, object: subscription({ price: P.publisherM }) }),
      };
      h.setSub('sub_123', { items: { data: [{ price: { id: P.publisherM } }] } }); // Stripe's final state
      await run(h, async (b) => {
        for (const id of order) assert.equal((await h.deliver(b, payloads[id])).status, 200);
      });
      assert.equal(h.store.tier('user_1'), 'publisher', order.join(','));
      assert.ok(!h.store.writes.some(([, p]) => p.subscriptionTier === 'author'), order.join(','));
    }
  });

  test('Stripe read failure: 500, nothing written or recorded; the retry is applied once', async () => {
    const h = harness();
    h.stripe.hooks.failRetrieve = 1;
    const payload = h.event({ id: 'evt_sf' });
    await run(h, async (b) => {
      assert.equal((await h.deliver(b, payload)).status, 500);
      assert.equal(h.ledger.rows.size, 0);
      assert.equal(h.store.writes.length, 0);
      assert.equal((await h.deliver(b, payload)).status, 200);
      assert.equal((await h.deliver(b, payload)).body.duplicate, true);
    });
    assert.equal(h.store.writes.length, 1);
  });

  test('subscription missing in Stripe on an update event: retryable failure, no change', async () => {
    const h = harness();
    h.stripe.hooks.missing.add('sub_123');
    await run(h, async (b) => assert.equal((await h.deliver(b, h.event({ id: 'evt_m' }))).status, 500));
    assert.equal(h.ledger.rows.size, 0);
    assert.equal(h.store.tier('user_1'), 'free');
  });

  test('subscription missing in Stripe on a deleted event: treated as canceled', async () => {
    const h = harness();
    await run(h, async (b) => {
      await h.deliver(b, h.event());
      assert.equal(h.store.tier('user_1'), 'author');
      const deleted = h.event({ id: 'evt_del', type: 'customer.subscription.deleted' });
      h.stripe.hooks.missing.add('sub_123');
      assert.equal((await h.deliver(b, deleted)).status, 200);
    });
    assert.equal(h.store.tier('user_1'), 'free');
  });

  for (const [what, key] of [['state write', 'putState'], ['lock', 'lock'], ['claim', 'claim']]) {
    test(`database ${what} failure rolls back everything; retry succeeds`, async () => {
      const h = harness();
      h.ledger.failures[key] = 1;
      const payload = h.event({ id: `evt_${key}` });
      await run(h, async (b) => {
        assert.equal((await h.deliver(b, payload)).status, 500);
        assert.equal(h.store.tier('user_1'), 'free');
        assert.equal(h.ledger.rows.size, 0);
        assert.equal(h.ledger.states.size, 0);
        assert.equal((await h.deliver(b, payload)).status, 200);
      });
      assert.equal(h.store.tier('user_1'), 'author');
      assert.equal(h.store.writes.length, 1);
    });
  }
});

// ---------------------------------------------------------------------------
describe('cancellation and reactivation', () => {
  test('active -> past_due -> active -> cancel at period end -> deleted', async () => {
    const h = harness();
    const tiers = [];
    await run(h, async (b) => {
      const step = async (patch, type) => {
        if (patch) h.setSub('sub_123', patch);
        assert.equal((await h.deliver(b, h.event({ type }))).status, 200);
        tiers.push(h.store.tier('user_1'));
      };
      await step(null);                                        // active
      await step({ status: 'past_due' });                      // payment failed
      await step({ status: 'active' });                        // recovered
      await step({ cancel_at_period_end: true });              // still active until period end
      await step({ status: 'canceled' }, 'customer.subscription.deleted');
    });
    assert.deepEqual(tiers, ['author', 'free', 'author', 'author', 'free']);
  });

  test('a new subscription after cancellation is not undone by late events for the old one', async () => {
    const h = harness({ subs: { sub_123: subscription(), sub_456: subscription({ id: 'sub_456', price: P.publisherM }) } });
    await run(h, async (b) => {
      await h.deliver(b, h.event());
      h.setSub('sub_123', { status: 'canceled' });
      await h.deliver(b, h.event({ type: 'customer.subscription.deleted' }));
      assert.equal(h.store.tier('user_1'), 'free');
      // Checkout links the new subscription, then Stripe activates it.
      h.store.users.get('user_1').stripeSubscriptionId = 'sub_456';
      await h.deliver(b, h.event({ sub: 'sub_456' }));
      assert.equal(h.store.tier('user_1'), 'publisher');
      // A late/replayed event for the old subscription.
      const r = await h.deliver(b, h.event({ id: 'evt_late', type: 'customer.subscription.deleted' }));
      assert.equal(r.status, 200);
    });
    assert.equal(h.store.tier('user_1'), 'publisher');
    assert.equal(h.rowStatus('evt_late'), 'subscription_not_linked_to_user');
  });

  test('checkout sync and webhook share rules and ordering', async () => {
    const h = harness();
    const sync = createTierSync({ ledger: h.ledger, store: h.store, getPriceConfig: () => config });
    // Checkout: snapshot time read before the Stripe call.
    const at = await sync.now();
    const r = await sync.applySnapshot(subscription(), at);
    assert.equal(r.decision.reason, 'granted');
    assert.equal(h.store.tier('user_1'), 'author');
    // A webhook carrying a later snapshot (cancel) applies...
    h.setSub('sub_123', { status: 'canceled' });
    await run(h, async (b) => assert.equal((await h.deliver(b, h.event({ type: 'customer.subscription.deleted' }))).status, 200));
    assert.equal(h.store.tier('user_1'), 'free');
    // ...and a checkout snapshot taken before it is stale.
    const late = await sync.applySnapshot(subscription(), at);
    assert.equal(late.stale, true);
    assert.equal(h.store.tier('user_1'), 'free');
  });
});

// ---------------------------------------------------------------------------
describe('organization billing webhook', () => {
  function orgHarness({ org = { id: 7, stripeSubscriptionId: 'sub_org' }, sub = subscription({ id: 'sub_org', customer: 'cus_org', metadata: { organizationId: '7' } }) } = {}) {
    const stripe = fakeStripe({ [sub.id]: sub });
    const store = fakeOrgStore([org]);
    const ledger = memoryLedger();
    const app = express();
    installBodyParsers(app);
    app.post('/api/organizations/billing/webhook', createOrgBillingWebhookHandler({ stripe, getWebhookSecret: () => SECRET, ledger, store }));
    const deliver = async (b, payload) => {
      const r = await fetch(`${b}/api/organizations/billing/webhook`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Stripe-Signature': sign(payload, { secret: SECRET }) }, body: payload,
      });
      return { status: r.status, body: await r.json() };
    };
    return { stripe, store, ledger, app, deliver };
  }

  test('invoice.payment_failed uses Stripe\'s current status, not an inferred one', async () => {
    const o = orgHarness();
    o.stripe.subs.get('sub_org').status = 'past_due';
    const payload = eventPayload({ id: 'evt_inv', type: 'invoice.payment_failed', object: { id: 'in_1', customer: 'cus_org', subscription: 'sub_org' } });
    await withServer(o.app, async (b) => assert.equal((await o.deliver(b, payload)).status, 200));
    assert.equal(o.store.orgs.get(7).subscriptionStatus, 'past_due');
  });

  test('cancellation drops the organization to starter (existing behaviour) exactly once', async () => {
    const o = orgHarness({ org: { id: 7, stripeSubscriptionId: 'sub_org', subscriptionTier: 'professional' } });
    o.stripe.subs.get('sub_org').status = 'canceled';
    const payload = eventPayload({ id: 'evt_oc', type: 'customer.subscription.deleted', object: o.stripe.subs.get('sub_org') });
    await withServer(o.app, async (b) => {
      assert.equal((await o.deliver(b, payload)).status, 200);
      assert.equal((await o.deliver(b, payload)).body.duplicate, true);
    });
    assert.deepEqual(o.store.writes, [[7, { subscriptionStatus: 'canceled', subscriptionTier: 'starter' }]]);
  });

  test('metadata pointing at an organization that is not linked to the subscription changes nothing', async () => {
    const o = orgHarness({ org: { id: 7, stripeSubscriptionId: 'sub_someone_else', subscriptionTier: 'professional' } });
    o.stripe.subs.get('sub_org').status = 'canceled';
    const payload = eventPayload({ id: 'evt_x', type: 'customer.subscription.deleted', object: o.stripe.subs.get('sub_org') });
    await withServer(o.app, async (b) => assert.equal((await o.deliver(b, payload)).status, 200));
    assert.deepEqual(o.store.writes, []);
    assert.equal(o.ledger.rows.get('org-billing:evt_x').status, 'subscription_not_linked_to_organization');
  });
});
