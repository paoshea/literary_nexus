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
        items: { data: [{ price: { id: 'price_author_monthly' } }] },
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

  function fakeStorage() {
    const tiers = new Map();
    const calls = [];
    return {
      tiers,
      calls,
      async getUserByStripeCustomerId(customerId) {
        return customerId === 'cus_123' ? { id: 'user_1' } : undefined;
      },
      async updateUserSubscription(userId, tier) {
        calls.push([userId, tier]);
        tiers.set(userId, tier);
      },
    };
  }

  const tierFromPrice = (id) =>
    ({ price_author_monthly: 'author', price_publisher_monthly: 'publisher' })[id] || 'free';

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
    const storage = fakeStorage();
    const handler = createSubscriptionTierWebhookHandler({
      stripe, getWebhookSecret: () => SECRET, storage, getTierFromPriceId: tierFromPrice,
    });
    const payload = JSON.stringify(subscriptionEvent(), null, 2);
    await withServer(makeApp({ handler }), async (base) => {
      const r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 200);
      assert.deepEqual(await r.json(), { received: true });
    });
    assert.deepEqual(storage.calls, [['user_1', 'author']]);
  });

  test('signature failures return 400 and never touch storage', async () => {
    const storage = fakeStorage();
    const handler = createSubscriptionTierWebhookHandler({
      stripe, getWebhookSecret: () => SECRET, storage, getTierFromPriceId: tierFromPrice,
    });
    const payload = JSON.stringify(subscriptionEvent());
    const tampered = JSON.stringify(subscriptionEvent({ status: 'active', items: { data: [{ price: { id: 'price_publisher_monthly' } }] } }));

    await withServer(makeApp({ handler }), async (base) => {
      // wrong secret
      let r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload, 'whsec_wrong') });
      assert.equal(r.status, 400);
      // body tampered after signing
      r = await post(base, '/api/stripe-webhook', tampered, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 400);
      // missing signature header
      r = await post(base, '/api/stripe-webhook', payload);
      assert.equal(r.status, 400);
      // garbage signature header
      r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': 't=1,v1=deadbeef' });
      assert.equal(r.status, 400);
      // empty body (nothing to capture)
      r = await fetch(`${base}/api/stripe-webhook`, { method: 'POST', headers: { 'Stripe-Signature': sign('') } });
      assert.equal(r.status, 400);
    });
    assert.deepEqual(storage.calls, []);
  });

  test('missing webhook secret configuration fails closed with 400', async () => {
    const storage = fakeStorage();
    const handler = createSubscriptionTierWebhookHandler({
      stripe, getWebhookSecret: () => undefined, storage, getTierFromPriceId: tierFromPrice,
    });
    const payload = JSON.stringify(subscriptionEvent());
    await withServer(makeApp({ handler }), async (base) => {
      const r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 400);
    });
    assert.deepEqual(storage.calls, []);
  });

  test('duplicate delivery of the same event is accepted and converges on the same state', async () => {
    const storage = fakeStorage();
    const handler = createSubscriptionTierWebhookHandler({
      stripe, getWebhookSecret: () => SECRET, storage, getTierFromPriceId: tierFromPrice,
    });
    const payload = JSON.stringify(subscriptionEvent());
    const header = sign(payload);
    await withServer(makeApp({ handler }), async (base) => {
      const a = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': header });
      const b = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': header });
      assert.equal(a.status, 200);
      assert.equal(b.status, 200);
    });
    assert.equal(storage.tiers.get('user_1'), 'author');
    assert.ok(storage.calls.every(([u, t]) => u === 'user_1' && t === 'author'));
  });

  test('cancelled subscription downgrades to free', async () => {
    const storage = fakeStorage();
    const handler = createSubscriptionTierWebhookHandler({
      stripe, getWebhookSecret: () => SECRET, storage, getTierFromPriceId: tierFromPrice,
    });
    const payload = JSON.stringify({ ...subscriptionEvent({ status: 'canceled' }), type: 'customer.subscription.deleted' });
    await withServer(makeApp({ handler }), async (base) => {
      const r = await post(base, '/api/stripe-webhook', payload, { 'Stripe-Signature': sign(payload) });
      assert.equal(r.status, 200);
    });
    assert.deepEqual(storage.calls, [['user_1', 'free']]);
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
