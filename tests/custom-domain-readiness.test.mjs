#!/usr/bin/env node
/**
 * Regression tests for custom-domain readiness:
 *   - canonical APP_URL resolution + validation (emails, share links)
 *   - trusted-host / request-origin handling for old and new hostnames
 *   - client "external browser" host classification
 *   - credentialed CORS allowlist
 *   - Stripe webhook raw-body signature verification, failure modes and
 *     duplicate delivery
 *
 * No network, database or live Stripe calls: webhooks are signed locally
 * with Stripe's test-header helper.
 *
 * Run:  node --import tsx tests/custom-domain-readiness.test.mjs
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import Stripe from 'stripe';

const appUrl = await import('../server/config/app-url.ts');
const hosts = await import('../shared/app-hosts.ts');
const { installBodyParsers } = await import('../server/body-parsers.ts');
const { corsAllowlist } = await import('../server/middleware/cors.ts');
const { getStripeWebhookPayload, MissingRawBodyError } = await import('../server/stripe-webhook-payload.ts');
const { createSubscriptionTierWebhookHandler } = await import('../server/stripe/subscription-tier-webhook.ts');
const { createStripeWebhookHandler, endpointSecretFrom, isValidWebhookSecret } = await import('../server/stripe/webhook-pipeline.ts');

const { loadPriceConfig } = await import('../server/stripe/price-config.ts');
const fakes = await import('./helpers/stripe-fakes.mjs');
const { memoryLedger, fakeTierStore, fakeStripe, PRICES } = fakes;
const priceConfig = loadPriceConfig(PRICES);
const AUTHOR = PRICES.STRIPE_PRICE_AUTHOR_MONTHLY;
const PUBLISHER = PRICES.STRIPE_PRICE_PUBLISHER_MONTHLY;

const OLD_HOST = 'literary-nexus-PhilO1.replit.app';
const NEW_HOST = 'bookbridge.milagro-nexus.com';
const NEW_URL = `https://${NEW_HOST}`;
const OLD_URL = `https://${OLD_HOST.toLowerCase()}`;
const DEV_HOST = 'abc123-00-xyz.riker.replit.dev';

const prod = (extra = {}) => ({ NODE_ENV: 'production', REPLIT_DOMAINS: OLD_HOST, ...extra });
const dev = (extra = {}) => ({ NODE_ENV: 'development', REPLIT_DOMAINS: DEV_HOST, REPLIT_DEV_DOMAIN: DEV_HOST, ...extra });

// Silence the expected "[app-url] Ignoring invalid ..." warnings.
const origWarn = console.warn;
console.warn = () => {};
process.on('exit', () => { console.warn = origWarn; });

async function withServer(app, fn) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    return await fn(base);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

// ---------------------------------------------------------------------------
describe('canonical APP_URL resolution', () => {
  test('APP_URL on the new custom domain wins in production', () => {
    assert.equal(appUrl.resolveAppBaseUrl(prod({ APP_URL: NEW_URL })), NEW_URL);
  });

  test('trailing slash is normalized away', () => {
    assert.equal(appUrl.resolveAppBaseUrl(prod({ APP_URL: `${NEW_URL}/` })), NEW_URL);
  });

  test('legacy BASE_URL / FRONTEND_URL are still honoured, APP_URL takes precedence', () => {
    assert.equal(appUrl.resolveAppBaseUrl(prod({ BASE_URL: NEW_URL })), NEW_URL);
    assert.equal(appUrl.resolveAppBaseUrl(prod({ FRONTEND_URL: NEW_URL })), NEW_URL);
    assert.equal(
      appUrl.resolveAppBaseUrl(prod({ APP_URL: NEW_URL, BASE_URL: 'https://other.example.com' })),
      NEW_URL,
    );
  });

  test('missing APP_URL in production falls back to the Replit deployment domain (current behaviour)', () => {
    assert.equal(appUrl.resolveAppBaseUrl(prod()), OLD_URL);
  });

  test('first REPLIT_DOMAINS entry is used when several are listed', () => {
    assert.equal(
      appUrl.resolveAppBaseUrl(prod({ REPLIT_DOMAINS: `${OLD_HOST},${NEW_HOST}` })),
      OLD_URL,
    );
  });

  test('production with no APP_URL and no REPLIT_DOMAINS fails loudly', () => {
    assert.throws(() => appUrl.resolveAppBaseUrl({ NODE_ENV: 'production' }), appUrl.AppUrlConfigError);
  });

  for (const bad of [
    'bookbridge.milagro-nexus.com',          // not absolute
    '/relative',                              // relative
    'http://bookbridge.milagro-nexus.com',    // http in production
    'ftp://bookbridge.milagro-nexus.com',     // wrong scheme
    'https://user:pw@bookbridge.milagro-nexus.com', // credentials
    'https://bookbridge.milagro-nexus.com/app',     // path
    'https://bookbridge.milagro-nexus.com/?x=1',    // query
    '   ',                                    // blank
  ]) {
    test(`malformed APP_URL ${JSON.stringify(bad)} is ignored in production`, () => {
      assert.equal(appUrl.resolveAppBaseUrl(prod({ APP_URL: bad })), OLD_URL);
    });
  }

  test('development defaults to the Replit dev domain, then localhost', () => {
    assert.equal(appUrl.resolveAppBaseUrl(dev()), `https://${DEV_HOST}`);
    assert.equal(appUrl.resolveAppBaseUrl({ NODE_ENV: 'development' }), 'http://localhost:5000');
    assert.equal(appUrl.resolveAppBaseUrl({ NODE_ENV: 'development', PORT: '3000' }), 'http://localhost:3000');
  });

  test('http://localhost APP_URL is allowed in development only', () => {
    assert.equal(appUrl.resolveAppBaseUrl({ NODE_ENV: 'development', APP_URL: 'http://localhost:5000' }), 'http://localhost:5000');
    assert.equal(appUrl.resolveAppBaseUrl(prod({ APP_URL: 'http://localhost:5000' })), OLD_URL);
  });

  test('buildAppUrl produces absolute HTTPS links and rejects protocol-relative paths', () => {
    assert.equal(appUrl.buildAppUrl('/achievements', NEW_URL), `${NEW_URL}/achievements`);
    assert.equal(appUrl.buildAppUrl('/', NEW_URL), NEW_URL);
    assert.equal(
      appUrl.buildAppUrl('/reset-password?token=abc', NEW_URL),
      `${NEW_URL}/reset-password?token=abc`,
    );
    assert.throws(() => appUrl.buildAppUrl('//evil.example.com/x', NEW_URL));
    assert.throws(() => appUrl.buildAppUrl('achievements', NEW_URL));
  });

  test('getAppBaseUrl / buildAppUrl read process.env', () => {
    const saved = { ...process.env };
    try {
      process.env.NODE_ENV = 'production';
      process.env.APP_URL = NEW_URL;
      assert.equal(appUrl.buildAppUrl('/subscribe'), `${NEW_URL}/subscribe`);
    } finally {
      for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
      Object.assign(process.env, saved);
    }
  });
});

// ---------------------------------------------------------------------------
describe('trusted hosts and request-origin URLs', () => {
  const env = prod({ APP_URL: NEW_URL });
  const req = (hostname, protocol = 'https', hostHeader = hostname) => ({
    hostname,
    protocol,
    get: (h) => (h.toLowerCase() === 'host' ? hostHeader : undefined),
  });

  test('old Replit host and new custom domain are both trusted', () => {
    assert.ok(appUrl.isTrustedHost(OLD_HOST, env));
    assert.ok(appUrl.isTrustedHost(NEW_HOST, env));
    assert.ok(appUrl.isTrustedHost(NEW_HOST.toUpperCase(), env));
  });

  test('the custom domain is trusted even before APP_URL is set', () => {
    assert.ok(appUrl.isTrustedHost(NEW_HOST, prod()));
  });

  test('unknown hosts and localhost (in production) are not trusted', () => {
    assert.ok(!appUrl.isTrustedHost('evil.example.com', env));
    assert.ok(!appUrl.isTrustedHost(`${NEW_HOST}.evil.example.com`, env));
    assert.ok(!appUrl.isTrustedHost('localhost', env));
    assert.ok(!appUrl.isTrustedHost(undefined, env));
  });

  test('getRequestBaseUrl keeps the user on the trusted host they came from', () => {
    assert.equal(appUrl.getRequestBaseUrl(req(OLD_HOST.toLowerCase()), env), OLD_URL);
    assert.equal(appUrl.getRequestBaseUrl(req(NEW_HOST), env), NEW_URL);
  });

  test('getRequestBaseUrl forces https in production even if proxy reports http', () => {
    assert.equal(appUrl.getRequestBaseUrl(req(NEW_HOST, 'http'), env), NEW_URL);
  });

  test('getRequestBaseUrl falls back to canonical for a spoofed Host', () => {
    assert.equal(appUrl.getRequestBaseUrl(req('evil.example.com'), env), NEW_URL);
    assert.equal(appUrl.getRequestBaseUrl(req(''), env), NEW_URL);
  });

  test('getRequestBaseUrl keeps localhost port in development', () => {
    assert.equal(
      appUrl.getRequestBaseUrl(req('localhost', 'http', 'localhost:5000'), { NODE_ENV: 'development' }),
      'http://localhost:5000',
    );
  });
});

// ---------------------------------------------------------------------------
describe('client hosted-deployment detection (replaces hostname.includes("replit"))', () => {
  test('Replit and custom-domain hosts are hosted deployments', () => {
    assert.ok(hosts.isHostedAppHostname(OLD_HOST));
    assert.ok(hosts.isHostedAppHostname(DEV_HOST));
    assert.ok(hosts.isHostedAppHostname('something.replit.io'));
    assert.ok(hosts.isHostedAppHostname(NEW_HOST));
    assert.ok(hosts.isHostedAppHostname(`${NEW_HOST}.`)); // trailing dot
  });

  test('localhost and unknown hosts remain "external" (existing behaviour preserved)', () => {
    assert.ok(!hosts.isHostedAppHostname('localhost'));
    assert.ok(!hosts.isHostedAppHostname('127.0.0.1'));
    assert.ok(!hosts.isHostedAppHostname('evil.example.com'));
    assert.ok(!hosts.isHostedAppHostname('replit.app.evil.example.com'));
    assert.ok(!hosts.isHostedAppHostname(`www.${NEW_HOST}`)); // not configured
  });

  test('extra hosts supplied via configuration are honoured', () => {
    assert.ok(hosts.isHostedAppHostname('staging.example.com', ['staging.example.com']));
  });
});

// ---------------------------------------------------------------------------
describe('credentialed CORS allowlist', () => {
  const env = prod({ APP_URL: NEW_URL });

  test('isTrustedOrigin accepts exact first-party HTTPS origins only', () => {
    assert.ok(appUrl.isTrustedOrigin(NEW_URL, env));
    assert.ok(appUrl.isTrustedOrigin(OLD_URL, env));
    assert.ok(!appUrl.isTrustedOrigin(`http://${NEW_HOST}`, env));
    assert.ok(!appUrl.isTrustedOrigin('https://evil.example.com', env));
    assert.ok(!appUrl.isTrustedOrigin(`https://${NEW_HOST}.evil.example.com`, env));
    assert.ok(!appUrl.isTrustedOrigin(`${NEW_URL}/path`, env));
    assert.ok(!appUrl.isTrustedOrigin('null', env));
    assert.ok(!appUrl.isTrustedOrigin('not a url', env));
    assert.ok(!appUrl.isTrustedOrigin(undefined, env));
  });

  test('random *.replit.dev origins: allowed in development, rejected in production', () => {
    assert.ok(appUrl.isTrustedOrigin('https://other.riker.replit.dev', dev()));
    assert.ok(!appUrl.isTrustedOrigin('https://other.riker.replit.dev', env));
  });

  test('localhost origins: allowed in development, rejected in production', () => {
    assert.ok(appUrl.isTrustedOrigin('http://localhost:5173', dev()));
    assert.ok(!appUrl.isTrustedOrigin('http://localhost:5000', env));
  });

  test('CORS_ALLOWED_ORIGINS adds explicit origins', () => {
    const e = prod({ CORS_ALLOWED_ORIGINS: 'https://partner.example.com, https://admin.example.org' });
    assert.ok(appUrl.isTrustedOrigin('https://partner.example.com', e));
    assert.ok(appUrl.isTrustedOrigin('https://admin.example.org', e));
    assert.ok(!appUrl.isTrustedOrigin('https://other.example.com', e));
  });

  test('middleware reflects trusted origins with credentials and omits headers otherwise', async () => {
    const app = express();
    app.use(corsAllowlist(env));
    app.get('/api/ping', (_req, res) => res.json({ ok: true }));

    await withServer(app, async (base) => {
      for (const origin of [NEW_URL, OLD_URL]) {
        const r = await fetch(`${base}/api/ping`, { headers: { Origin: origin } });
        assert.equal(r.status, 200);
        assert.equal(r.headers.get('access-control-allow-origin'), origin);
        assert.equal(r.headers.get('access-control-allow-credentials'), 'true');
        assert.match(r.headers.get('vary') ?? '', /Origin/);
      }

      const evil = await fetch(`${base}/api/ping`, { headers: { Origin: 'https://evil.example.com' } });
      assert.equal(evil.status, 200);
      assert.equal(evil.headers.get('access-control-allow-origin'), null);
      assert.equal(evil.headers.get('access-control-allow-credentials'), null);

      const none = await fetch(`${base}/api/ping`);
      assert.equal(none.status, 200);
      assert.equal(none.headers.get('access-control-allow-origin'), null);

      const pre = await fetch(`${base}/api/ping`, {
        method: 'OPTIONS',
        headers: { Origin: NEW_URL, 'Access-Control-Request-Method': 'POST' },
      });
      assert.equal(pre.status, 200);
      assert.equal(pre.headers.get('access-control-allow-origin'), NEW_URL);
      assert.match(pre.headers.get('access-control-allow-methods') ?? '', /POST/);

      const evilPre = await fetch(`${base}/api/ping`, {
        method: 'OPTIONS',
        headers: { Origin: 'https://evil.example.com', 'Access-Control-Request-Method': 'POST' },
      });
      assert.equal(evilPre.status, 200);
      assert.equal(evilPre.headers.get('access-control-allow-origin'), null);
    });
  });
});

// ---------------------------------------------------------------------------
describe('Stripe webhook raw-body signature verification', () => {
  const SECRET = 'whsec_test_custom_domain_readiness';
  const stripe = new Stripe('sk_test_offline_dummy_key');

  const subscriptionEvent = (overrides = {}) => ({
    id: 'evt_test_1',
    object: 'event',
    type: 'customer.subscription.updated',
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: 'sub_123',
        object: 'subscription',
        customer: 'cus_123',
        status: 'active',
        items: { data: [{ price: { id: AUTHOR } }] },
        ...overrides,
      },
    },
  });

  // Pretty-printed JSON: re-serializing the parsed body would NOT reproduce
  // these bytes, so a passing test proves the raw bytes are used.
  const sign = (payload, secret = SECRET) =>
    stripe.webhooks.generateTestHeaderString({ payload, secret });

  function makeApp({ parsers = 'production', handler } = {}) {
    const app = express();
    if (parsers === 'production') {
      installBodyParsers(app);
    } else {
      // Pre-fix configuration, reproduced to document the root cause.
      app.use(express.json({ limit: '10mb', type: ['application/json', 'text/plain'] }));
    }
    app.post('/api/stripe-webhook', handler);
    app.post('/api/not-a-webhook', (req, res) => {
      try {
        getStripeWebhookPayload(req);
        res.json({ captured: true });
      } catch (e) {
        res.status(400).json({ captured: false, missing: e instanceof MissingRawBodyError });
      }
    });
    return app;
  }

  // Stripe-side current state (authoritative) + one linked free user.
  function setup({ status = 'active', price = AUTHOR, secret = SECRET } = {}) {
    const stripeFake = fakeStripe({ sub_123: fakes.subscription({ status, price }) });
    const store = fakeTierStore([{ id: 'user_1', stripeCustomerId: 'cus_123', stripeSubscriptionId: 'sub_123' }]);
    const ledger = memoryLedger();
    const handler = createSubscriptionTierWebhookHandler({
      stripe: stripeFake, getWebhookSecret: () => secret, ledger, store, getPriceConfig: () => priceConfig,
    });
    return { stripeFake, store, ledger, handler };
  }

  const post = (base, path, body, headers = {}) =>
    fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body,
    });

  test('root cause: with the old parser setup, a correctly signed event is rejected', async () => {
    const payload = JSON.stringify(subscriptionEvent(), null, 2);
    const app = makeApp({
      parsers: 'legacy',
      handler: (req, res) => {
        try {
          stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], SECRET);
          res.json({ ok: true });
        } catch (e) {
          res.status(400).json({ error: e.message });
        }
      },
    });
    await withServer(app, async (base) => {
      const r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 400);
      const body = await r.json();
      assert.match(body.error, /string or a Buffer|signature/i);
    });
  });

  test('valid signature is accepted and the tier update is applied', async () => {
    const { store, handler } = setup();
    const payload = JSON.stringify(subscriptionEvent(), null, 2);
    await withServer(makeApp({ handler }), async (base) => {
      const r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 200);
      assert.deepEqual(await r.json(), { received: true });
    });
    assert.deepEqual(store.writes, [['user_1', { subscriptionTier: 'author' }]]);
  });

  test('signature failures return 400 and never touch storage or Stripe', async () => {
    const { store, handler, stripeFake } = setup();
    const payload = JSON.stringify(subscriptionEvent());
    const tampered = JSON.stringify(subscriptionEvent({ items: { data: [{ price: { id: PUBLISHER } }] } }));

    await withServer(makeApp({ handler }), async (base) => {
      let r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload, 'whsec_wrong') });
      assert.equal(r.status, 400);
      r = await post(base, '/api/stripe-webhook', tampered, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 400);
      r = await post(base, '/api/stripe-webhook', payload);
      assert.equal(r.status, 400);
      r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': 't=1,v1=deadbeef' });
      assert.equal(r.status, 400);
      r = await fetch(`${base}/api/stripe-webhook`, { method: 'POST', headers: { 'Stripe-Signature': sign('') } });
      assert.equal(r.status, 400);
    });
    assert.deepEqual(store.writes, []);
    assert.deepEqual(stripeFake.calls, []);
  });

  test('missing webhook secret configuration fails closed with 500', async () => {
    const { store, handler } = setup({ secret: null });
    const payload = JSON.stringify(subscriptionEvent());
    await withServer(makeApp({ handler }), async (base) => {
      const r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 500);
      assert.equal((await r.json()).code, 'SECRET_NOT_CONFIGURED');
    });
    assert.deepEqual(store.writes, []);
  });

  test('duplicate delivery of the same event is accepted and applied once', async () => {
    const { store, handler } = setup();
    const payload = JSON.stringify(subscriptionEvent());
    const header = sign(payload);
    await withServer(makeApp({ handler }), async (base) => {
      const a = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': header });
      const b = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': header });
      assert.equal(a.status, 200);
      assert.equal(b.status, 200);
    });
    assert.equal(store.tier('user_1'), 'author');
    assert.equal(store.writes.length, 1);
  });

  test('cancelled subscription revokes the tier it granted', async () => {
    const { store, handler, stripeFake } = setup();
    const grant = JSON.stringify(subscriptionEvent());
    const cancel = JSON.stringify({ ...subscriptionEvent({ status: 'canceled' }), id: 'evt_test_2', type: 'customer.subscription.deleted' });
    await withServer(makeApp({ handler }), async (base) => {
      assert.equal((await post(base, '/api/stripe-webhook', grant, { 'Stripe-Signature': sign(grant) })).status, 200);
      stripeFake.subs.get('sub_123').status = 'canceled';
      assert.equal((await post(base, '/api/stripe-webhook', cancel, { 'Stripe-Signature': sign(cancel) })).status, 200);
    });
    assert.deepEqual(store.writes.map(([, p]) => p.subscriptionTier), ['author', 'free']);
  });

  test('raw body is captured only for Stripe webhook paths; JSON parsing still works', async () => {
    const app = makeApp({
      handler: (req, res) => res.json({ parsedType: req.body?.type, rawLength: getStripeWebhookPayload(req).length }),
    });
    await withServer(app, async (base) => {
      const payload = JSON.stringify({ type: 'ping' });
      const r = await post(base, '/api/stripe-webhook?x=1', payload);
      assert.deepEqual(await r.json(), { parsedType: 'ping', rawLength: Buffer.byteLength(payload) });

      const other = await post(base, '/api/not-a-webhook', payload);
      assert.equal(other.status, 400);
      assert.deepEqual(await other.json(), { captured: false, missing: true });
    });
  });
});

// ---------------------------------------------------------------------------
describe('Stripe webhook pipeline: verification, idempotency, failure handling', () => {
  const SECRET = 'whsec_test_pipeline';
  const stripe = new Stripe('sk_test_offline_dummy_key');
  const sign = (payload, opts = {}) =>
    stripe.webhooks.generateTestHeaderString({ payload, secret: opts.secret ?? SECRET, timestamp: opts.timestamp });

  const subEvent = ({ id, created, type = 'customer.subscription.updated' }) =>
    JSON.stringify({ id, object: 'event', type, created, data: { object: { id: 'sub_123', object: 'subscription', customer: 'cus_123' } } });

  function appWith(handler, path = '/api/stripe-webhook') {
    const app = express();
    installBodyParsers(app);
    app.post(path, handler);
    return app;
  }
  const deliver = (base, payload, header, path = '/api/stripe-webhook') =>
    fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(header ? { 'Stripe-Signature': header } : {}) },
      body: payload,
    });
  function setup({ secret = SECRET, sub = fakes.subscription() } = {}) {
    const stripeFake = fakeStripe({ sub_123: sub });
    const store = fakeTierStore([{ id: 'user_1', stripeCustomerId: 'cus_123', stripeSubscriptionId: 'sub_123' }]);
    const ledger = memoryLedger();
    const handler = createSubscriptionTierWebhookHandler({
      stripe: stripeFake, getWebhookSecret: () => secret, ledger, store, getPriceConfig: () => priceConfig,
    });
    return { stripeFake, store, ledger, handler };
  }

  const now = Math.floor(Date.now() / 1000);

  test('secret validation: only whsec_ secrets are accepted', () => {
    assert.ok(isValidWebhookSecret('whsec_abc'));
    for (const bad of [undefined, '', '   ', 'sk_live_abc', 'whsec_', 'abc']) assert.ok(!isValidWebhookSecret(bad), String(bad));
  });

  test('malformed secret fails closed (500) and runs no side effects', async () => {
    const { store, handler } = setup({ secret: 'not_a_webhook_secret' });
    const payload = subEvent({ id: 'evt_a', created: now });
    await withServer(appWith(handler), async (base) => {
      const r = await deliver(base, payload, sign(payload, { secret: 'not_a_webhook_secret' }));
      assert.equal(r.status, 500);
    });
    assert.deepEqual(store.writes, []);
  });

  test('replayed delivery outside the 5-minute tolerance is rejected', async () => {
    const { store, ledger, handler } = setup();
    const payload = subEvent({ id: 'evt_old', created: now - 3600 });
    await withServer(appWith(handler), async (base) => {
      const r = await deliver(base, payload, sign(payload, { timestamp: now - 3600 }));
      assert.equal(r.status, 400);
      assert.equal((await r.json()).code, 'SIGNATURE_INVALID');
    });
    assert.deepEqual(store.writes, []);
    assert.equal(ledger.rows.size, 0);
  });

  test('duplicate delivery (same event id, fresh signature) is acknowledged without re-applying', async () => {
    const { store, ledger, handler, stripeFake } = setup();
    const payload = subEvent({ id: 'evt_dup', created: now });
    await withServer(appWith(handler), async (base) => {
      const a = await deliver(base, payload, sign(payload));
      const b = await deliver(base, payload, sign(payload));
      assert.equal(a.status, 200);
      assert.equal(b.status, 200);
      assert.equal((await b.json()).duplicate, true);
    });
    assert.equal(store.writes.length, 1);
    assert.equal(ledger.rows.size, 1);
    assert.equal(stripeFake.calls.length, 1, 'completed duplicates do not even read Stripe');
  });

  test('unknown and non-entitlement event types never change entitlements or call Stripe', async () => {
    const { store, ledger, handler, stripeFake } = setup();
    await withServer(appWith(handler), async (base) => {
      for (const [i, type] of ['customer.created', 'invoice.payment_failed', 'charge.refunded', 'totally.unknown.event', 'customer.subscription.created'].entries()) {
        const payload = JSON.stringify({ id: `evt_u${i}`, object: 'event', type, created: now, data: { object: { id: 'sub_123', customer: 'cus_123', status: 'active' } } });
        assert.equal((await deliver(base, payload, sign(payload))).status, 200, type);
      }
    });
    assert.deepEqual(store.writes, []);
    assert.deepEqual(stripeFake.calls, []);
    assert.equal(ledger.rows.size, 5);
    for (const row of ledger.rows.values()) assert.equal(row.status, 'acknowledged');
  });

  test('active subscription without a price is not guessed: 500, nothing recorded', async () => {
    const { store, ledger, handler } = setup({ sub: fakes.subscription({ price: null }) });
    const payload = subEvent({ id: 'evt_np', created: now });
    await withServer(appWith(handler), async (base) => {
      assert.equal((await deliver(base, payload, sign(payload))).status, 500);
    });
    assert.deepEqual(store.writes, []);
    assert.equal(ledger.rows.size, 0);
  });

  test('failed side effect rolls back and the retry is processed', async () => {
    const { store, ledger, handler } = setup();
    store.failures.update = 1;
    const payload = subEvent({ id: 'evt_retry', created: now });
    await withServer(appWith(handler), async (base) => {
      const first = await deliver(base, payload, sign(payload));
      assert.equal(first.status, 500);
      assert.equal(ledger.rows.size, 0, 'failed event must not be recorded as processed');
      assert.equal(ledger.states.size, 0);
      const retry = await deliver(base, payload, sign(payload));
      assert.equal(retry.status, 200);
    });
    assert.deepEqual(store.writes, [['user_1', { subscriptionTier: 'author' }]]);
    assert.equal(ledger.rows.size, 1);
  });

  test('ledger completion failure rolls back the entitlement change (Stripe will retry)', async () => {
    const { store, ledger, handler } = setup();
    ledger.failures.complete = 1;
    const payload = subEvent({ id: 'evt_lf', created: now });
    await withServer(appWith(handler), async (base) => {
      assert.equal((await deliver(base, payload, sign(payload))).status, 500);
      assert.equal(store.tier('user_1'), 'free', 'entitlement write rolled back with the ledger');
      assert.equal(ledger.rows.size, 0);
      assert.equal((await deliver(base, payload, sign(payload))).status, 200);
    });
    assert.equal(store.tier('user_1'), 'author');
  });

  test('ledger is namespaced per endpoint: the same event is processed once by each endpoint', async () => {
    const ledger = memoryLedger();
    const stripeFake = fakeStripe({ sub_123: fakes.subscription() });
    const seen = [];
    const mk = (endpoint) => createStripeWebhookHandler({
      endpoint, stripe: stripeFake, getWebhookSecret: () => SECRET, ledger,
      subscription: {
        idFor: (e) => e.data.object.id,
        fetch: (id) => stripeFake.subscriptions.retrieve(id),
        apply: async ({ event }) => { seen.push(`${endpoint}:${event.id}`); },
      },
    });
    const app = express();
    installBodyParsers(app);
    app.post('/api/stripe-webhook', mk('tier-sync'));
    app.post('/api/organizations/billing/webhook', mk('org-billing'));
    const payload = subEvent({ id: 'evt_shared', created: now });
    await withServer(app, async (base) => {
      for (const path of ['/api/stripe-webhook', '/api/organizations/billing/webhook', '/api/stripe-webhook']) {
        assert.equal((await deliver(base, payload, sign(payload), path)).status, 200);
      }
    });
    assert.deepEqual(seen, ['tier-sync:evt_shared', 'org-billing:evt_shared']);
  });

  test('acknowledge-only endpoints verify signatures and run no side effects', async () => {
    const handler = createStripeWebhookHandler({ endpoint: 'legacy-ack', stripe, getWebhookSecret: () => SECRET });
    const forged = JSON.stringify({ id: 'evt_forged', type: 'customer.subscription.deleted', data: { object: { id: 'sub_123' } } });
    await withServer(appWith(handler, '/api/stripe/webhook'), async (base) => {
      const unsigned = await deliver(base, forged, null, '/api/stripe/webhook');
      assert.equal(unsigned.status, 400);
      assert.equal((await unsigned.json()).code, 'SIGNATURE_MISSING');
      const badSig = await deliver(base, forged, 't=1,v1=00', '/api/stripe/webhook');
      assert.equal(badSig.status, 400);
      const good = subEvent({ id: 'evt_ok', created: now });
      const r = await deliver(base, good, sign(good), '/api/stripe/webhook');
      assert.equal(r.status, 200);
      assert.deepEqual(await r.json(), { received: true });
    });
  });

  test('subscription effects without a ledger are refused at construction', () => {
    assert.throws(() => createStripeWebhookHandler({
      endpoint: 'x', stripe, getWebhookSecret: () => SECRET,
      subscription: { idFor: () => null, fetch: async () => ({}), apply: async () => {} },
    }), /require a ledger/);
  });

  test('endpoint-specific secret overrides the shared secret', () => {
    assert.equal(endpointSecretFrom('X_SECRET', { X_SECRET: 'whsec_x', STRIPE_WEBHOOK_SECRET: 'whsec_shared' })(), 'whsec_x');
    assert.equal(endpointSecretFrom('X_SECRET', { STRIPE_WEBHOOK_SECRET: 'whsec_shared' })(), 'whsec_shared');
    assert.equal(endpointSecretFrom('X_SECRET', { X_SECRET: '  ', STRIPE_WEBHOOK_SECRET: 'whsec_shared' })(), 'whsec_shared');
    assert.equal(endpointSecretFrom('X_SECRET', {})(), undefined);
  });
});

// ---------------------------------------------------------------------------
describe('Stripe webhook route registration (static inventory of server source)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { STRIPE_WEBHOOK_PATHS } = await import('../server/stripe-webhook-payload.ts');

  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith('.ts')) files.push(p);
    }
  })('server');
  const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
  const routes = src['server/routes.ts'];

  // Strip line and block comments so commented-out code is not counted.
  const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const count = (s, re) => (code(s).match(re) || []).length;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

  test('each mounted Stripe webhook path is registered exactly once', () => {
    for (const p of ['/api/stripe-webhook', '/api/subscription/webhook', '/api/stripe/webhook']) {
      const total = files.reduce((n, f) => n + count(src[f], new RegExp(`\\.post\\(\\s*['"\`]${esc(p)}['"\`]`, 'g')), 0);
      assert.equal(total, 1, p);
    }
    assert.equal(count(src['server/routes/organizationRoutes.ts'], /router\.post\(\s*['"]\/billing\/webhook['"]/g), 1);
  });

  test('the /api/subscription router no longer registers a webhook (shadowing removed)', () => {
    assert.equal(count(src['server/routes/subscription-routes.ts'], /\.(post|all|use)\(\s*['"]\/webhook/g), 0);
    // and the router is still mounted at /api/subscription before the verified handler
    const mount = routes.indexOf("app.use('/api/subscription', subscriptionRoutes)");
    const verified = routes.indexOf("app.post('/api/subscription/webhook'");
    assert.ok(mount > 0 && verified > mount, 'router mounted before the verified handler');
  });

  test('every mounted webhook uses the verified pipeline; none reads req.body as the event', () => {
    for (const p of ['/api/stripe-webhook', '/api/subscription/webhook', '/api/stripe/webhook']) {
      const i = routes.indexOf(`app.post('${p}'`);
      const head = routes.slice(i, i + 160);
      assert.match(head, /create(Stripe|SubscriptionTier)WebhookHandler\(/, p);
    }
    const org = src['server/routes/organizationRoutes.ts'];
    const i = org.indexOf("router.post('/billing/webhook'");
    assert.match(org.slice(i, i + 120), /create(Stripe|OrgBilling)WebhookHandler\(/);
    assert.doesNotMatch(code(org), /event\s*=\s*req\.body/);
  });

  test('the obsolete /api/webhooks/stripe handler is not mounted anywhere', () => {
    for (const f of files) {
      if (f === 'server/webhook-handler.ts' || f === 'server/stripe-webhook-payload.ts') continue;
      assert.doesNotMatch(code(src[f]), /webhook-handler/, f);
      assert.doesNotMatch(code(src[f]), /['"]\/api\/webhooks\/stripe['"]/, f);
    }
  });

  test('raw body is captured for every mounted webhook path', () => {
    for (const p of ['/api/stripe-webhook', '/api/subscription/webhook', '/api/stripe/webhook', '/api/organizations/billing/webhook']) {
      assert.ok(STRIPE_WEBHOOK_PATHS.includes(p), p);
    }
  });
});
