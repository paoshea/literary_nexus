/**
 * In-memory fakes for Stripe webhook tests. No network, database or live
 * Stripe calls.
 *
 * memoryLedger() mirrors the Postgres ledger's transactional semantics:
 *  - transaction(): writes (ledger rows, subscription state, store writes
 *    made through tx.db) are buffered and applied only on commit; a throw
 *    discards them all (rollback).
 *  - lock(key): exclusive per key until the transaction ends.
 *  - claim(): unique per key; a concurrent claim of a key held by an open
 *    transaction waits for it, then sees a conflict (if it committed) or
 *    succeeds (if it rolled back), like INSERT ... ON CONFLICT DO NOTHING.
 */
import Stripe from 'stripe';

export const offlineStripe = new Stripe('sk_test_offline_dummy_key');

export function deferred() {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
}

export function memoryLedger({ startMs = Date.UTC(2026, 9, 22, 12) } = {}) {
  const rows = new Map();        // committed ledger rows: key -> row
  const states = new Map();      // committed subscription states: key -> state
  const lockTails = new Map();   // lock key -> promise of current holder's release
  const inflightClaims = new Map(); // ledger key -> promise resolved when owning tx ends
  const failures = { claim: 0, complete: 0, putState: 0, lock: 0 };
  let clock = startMs;
  const log = [];

  const ledger = {
    rows,
    states,
    failures,
    log,
    /** Ledger rows for events only (excludes subscription state rows). */
    eventRows() { return [...rows.entries()]; },
    async isCompleted(endpoint, eventId) { return rows.has(`${endpoint}:${eventId}`); },
    async now() { clock += 1; return new Date(clock); },
    setClock(ms) { clock = ms; },

    async transaction(fn) {
      const pendingRows = new Map();
      const pendingStates = new Map();
      const pendingOps = [];
      const releases = [];
      const ownedClaims = [];
      const end = deferred();

      const tx = {
        db: { pending: pendingOps },
        async lock(key) {
          if (failures.lock > 0) { failures.lock--; throw new Error('lock failed'); }
          const prev = lockTails.get(key) ?? Promise.resolve();
          const mine = deferred();
          lockTails.set(key, prev.then(() => mine.promise));
          await prev;
          log.push(`lock:${key}`);
          releases.push(() => mine.resolve());
        },
        async claim({ endpoint, event, subscriptionId, customerId }) {
          if (failures.claim > 0) { failures.claim--; throw new Error('claim failed'); }
          const key = `${endpoint}:${event.id}`;
          for (;;) {
            if (rows.has(key) || pendingRows.has(key)) return false;
            const other = inflightClaims.get(key);
            if (!other) break;
            await other; // wait for the other transaction to commit or roll back
          }
          inflightClaims.set(key, end.promise);
          ownedClaims.push(key);
          pendingRows.set(key, {
            eventType: event.type, subscriptionId, customerId, status: 'processing',
            occurredAt: new Date(event.created * 1000), userId: null,
          });
          return true;
        },
        async complete(endpoint, eventId, fields) {
          if (failures.complete > 0) { failures.complete--; throw new Error('ledger unavailable'); }
          const key = `${endpoint}:${eventId}`;
          const row = pendingRows.get(key);
          if (row) Object.assign(row, fields);
        },
        async getState(domain, subscriptionId) {
          const key = `state:${domain}:${subscriptionId}`;
          return pendingStates.get(key) ?? states.get(key) ?? null;
        },
        async putState(domain, subscriptionId, state) {
          if (failures.putState > 0) { failures.putState--; throw new Error('state write failed'); }
          pendingStates.set(`state:${domain}:${subscriptionId}`, {
            snapshotAt: state.snapshotAt, status: state.status, data: structuredClone(state.data ?? {}),
          });
        },
      };

      const finish = () => {
        for (const key of ownedClaims) inflightClaims.delete(key);
        for (const release of releases) release();
        end.resolve();
      };

      try {
        const result = await fn(tx);
        for (const [k, v] of pendingRows) rows.set(k, v);
        for (const [k, v] of pendingStates) states.set(k, v);
        for (const op of pendingOps) op();
        finish();
        return result;
      } catch (err) {
        finish();
        throw err;
      }
    },
  };
  return ledger;
}

/** Fake user store; writes made with a transaction's db are applied on commit. */
export function fakeTierStore(users = []) {
  const byId = new Map(users.map((u) => [u.id, {
    subscriptionTier: 'free', stripeCustomerId: null, stripeSubscriptionId: null,
    lifetimeMembership: false, isFoundingMember: false, isFoundingAuthor: false, isFoundingReader: false,
    platformRole: 'user', ...u,
  }]));
  const failures = { update: 0 };
  const writes = [];
  return {
    users: byId,
    writes,
    failures,
    tier(id) { return byId.get(id)?.subscriptionTier; },
    async findUsersByCustomerId(db, customerId) {
      return [...byId.values()].filter((u) => u.stripeCustomerId === customerId).map((u) => ({ ...u }));
    },
    async updateUser(db, userId, patch) {
      if (failures.update > 0) { failures.update--; throw new Error('db down'); }
      const apply = () => { Object.assign(byId.get(userId), patch); writes.push([userId, patch]); };
      if (db?.pending) db.pending.push(apply); else apply();
    },
  };
}

/** Fake org store with the same commit semantics. */
export function fakeOrgStore(orgs = []) {
  const byId = new Map(orgs.map((o) => [o.id, { subscriptionStatus: 'active', subscriptionTier: 'starter', ...o }]));
  const writes = [];
  return {
    orgs: byId,
    writes,
    async findOrganization(db, id) { const o = byId.get(id); return o ? { ...o } : null; },
    async updateOrganization(db, id, patch) {
      const apply = () => { Object.assign(byId.get(id), patch); writes.push([id, patch]); };
      if (db?.pending) db.pending.push(apply); else apply();
    },
  };
}

/**
 * Fake Stripe: real offline webhook verification + a controllable
 * subscriptions.retrieve backed by `subs` (id -> subscription object).
 */
export function fakeStripe(subs = {}) {
  const state = new Map(Object.entries(subs));
  const hooks = { beforeRetrieve: null, failRetrieve: 0, missing: new Set() };
  const calls = [];
  return {
    webhooks: offlineStripe.webhooks,
    subs: state,
    hooks,
    calls,
    subscriptions: {
      async retrieve(id) {
        calls.push(id);
        const snapshot = state.get(id) ? structuredClone(state.get(id)) : null;
        if (hooks.beforeRetrieve) await hooks.beforeRetrieve(id);
        if (hooks.failRetrieve > 0) {
          hooks.failRetrieve--;
          const err = new Error('Stripe API unavailable');
          err.type = 'StripeAPIError';
          err.statusCode = 503;
          throw err;
        }
        if (hooks.missing.has(id) || !snapshot) {
          const err = new Error(`No such subscription: '${id}'`);
          err.code = 'resource_missing';
          err.statusCode = 404;
          throw err;
        }
        return snapshot;
      },
    },
  };
}

export const PRICES = {
  STRIPE_PRICE_READER_MONTHLY: 'price_1ReaderMonthly01',
  STRIPE_PRICE_READER_YEARLY: 'price_1ReaderYearly001',
  STRIPE_PRICE_AUTHOR_MONTHLY: 'price_1AuthorMonthly01',
  STRIPE_PRICE_AUTHOR_YEARLY: 'price_1AuthorYearly001',
  STRIPE_PRICE_SELF_PUBLISHER_MONTHLY: 'price_1SelfPubMonthly1',
  STRIPE_PRICE_SELF_PUBLISHER_YEARLY: 'price_1SelfPubYearly01',
  STRIPE_PRICE_PUBLISHER_MONTHLY: 'price_1PublisherMonth1',
  STRIPE_PRICE_PUBLISHER_YEARLY: 'price_1PublisherYear01',
};

export function subscription({ id = 'sub_123', customer = 'cus_123', status = 'active', price = PRICES.STRIPE_PRICE_AUTHOR_MONTHLY, metadata = {} } = {}) {
  return {
    id, object: 'subscription', customer, status, metadata,
    items: { data: price === null ? [] : (Array.isArray(price) ? price : [price]).map((p) => ({ price: { id: p } })) },
  };
}

export function eventPayload({ id, type = 'customer.subscription.updated', created = Math.floor(Date.now() / 1000), object }) {
  return JSON.stringify({ id, object: 'event', type, created, data: { object } });
}

export function sign(payload, { secret, timestamp } = {}) {
  return offlineStripe.webhooks.generateTestHeaderString({ payload, secret, timestamp });
}

export async function withServer(app, fn) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    return await fn(base);
  } finally {
    await new Promise((r) => server.close(r));
  }
}
