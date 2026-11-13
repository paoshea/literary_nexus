#!/usr/bin/env node
/**
 * Stripe webhook safety for the domain launch:
 *   - every webhook path verifies the signature over the raw body
 *   - missing / malformed (non-whsec_) secrets fail closed
 *   - verified events are acknowledged with NO side effects
 *
 * No network, database or live Stripe calls: events are signed locally with
 * Stripe's test-header helper.
 *
 * Run:  node --import tsx tests/stripe-webhook-safety.test.mjs
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import Stripe from 'stripe';

const { installBodyParsers } = await import('../server/body-parsers.ts');
const { STRIPE_WEBHOOK_PATHS } = await import('../server/stripe-webhook-payload.ts');
const { CANONICAL_STRIPE_WEBHOOK, RETIRED_STRIPE_WEBHOOKS } = await import('../server/stripe-webhook-payload.ts');
const { createStripeWebhookHandler, endpointSecretFrom, isValidWebhookSecret } = await import('../server/stripe/webhook-pipeline.ts');

const SECRET = 'whsec_test_domain_launch_secret';
const stripe = new Stripe('sk_test_dummy_not_used');

async function withServer(app, fn) {
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

function appWith(secret) {
  const app = express();
  installBodyParsers(app);
  for (const p of STRIPE_WEBHOOK_PATHS) {
    app.post(p, createStripeWebhookHandler({ endpoint: p, stripe, getWebhookSecret: () => secret }));
  }
  return app;
}

const event = {
  id: 'evt_test_1',
  object: 'event',
  type: 'customer.subscription.updated',
  data: { object: { id: 'sub_1', customer: 'cus_1', status: 'active' } },
};
const payload = JSON.stringify(event);
const signed = (body = payload, secret = SECRET) => stripe.webhooks.generateTestHeaderString({ payload: body, secret });

async function post(base, path, body, headers = {}) {
  const r = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body });
  return { status: r.status, body: await r.json().catch(() => null) };
}

describe('secret validation', () => {
  test('only whsec_ values are accepted', () => {
    assert.equal(isValidWebhookSecret('whsec_abc'), true);
    assert.equal(isValidWebhookSecret('sk_live_abc'), false);
    assert.equal(isValidWebhookSecret(''), false);
    assert.equal(isValidWebhookSecret(undefined), false);
  });
  test('endpoint-specific variable wins, shared STRIPE_WEBHOOK_SECRET is the fallback', () => {
    assert.equal(endpointSecretFrom('X', { X: 'whsec_a', STRIPE_WEBHOOK_SECRET: 'whsec_b' })(), 'whsec_a');
    assert.equal(endpointSecretFrom('X', { STRIPE_WEBHOOK_SECRET: 'whsec_b' })(), 'whsec_b');
  });
});

describe('every webhook path', () => {
  for (const path of [CANONICAL_STRIPE_WEBHOOK]) {
    test(`${path}: valid signature -> 200 acknowledged, not processed`, async () => {
      await withServer(appWith(SECRET), async (base) => {
        const r = await post(base, path, payload, { 'stripe-signature': signed() });
        assert.equal(r.status, 200);
        assert.deepEqual(r.body, { received: true, processed: false });
      });
    });

    test(`${path}: unsigned forged event -> 400`, async () => {
      await withServer(appWith(SECRET), async (base) => {
        assert.equal((await post(base, path, payload)).status, 400);
      });
    });

    test(`${path}: tampered body -> 400`, async () => {
      await withServer(appWith(SECRET), async (base) => {
        const sig = signed();
        const tampered = payload.replace('active', 'canceled');
        assert.equal((await post(base, path, tampered, { 'stripe-signature': sig })).status, 400);
      });
    });

    test(`${path}: signed with another secret -> 400`, async () => {
      await withServer(appWith(SECRET), async (base) => {
        const r = await post(base, path, payload, { 'stripe-signature': signed(payload, 'whsec_other') });
        assert.equal(r.status, 400);
      });
    });
  }
});

describe('fail closed when unconfigured', () => {
  for (const [label, secret] of [['missing', undefined], ['sk_ key instead of whsec_', 'sk_test_wrong'], ['empty', '']]) {
    test(`${label} secret -> 500 even for a correctly signed event`, async () => {
      await withServer(appWith(secret), async (base) => {
        const r = await post(base, '/api/stripe/webhook', payload, { 'stripe-signature': signed() });
        assert.equal(r.status, 500);
      });
    });
  }
});

describe('no side effects', () => {
  test('the handler never touches anything but the response', async () => {
    let calls = 0;
    const trap = new Proxy({}, { get() { calls++; return () => {}; } });
    const app = express();
    installBodyParsers(app);
    app.post('/api/stripe/webhook', (req, _res, next) => { req.storage = trap; next(); },
      createStripeWebhookHandler({ endpoint: 't', stripe, getWebhookSecret: () => SECRET }));
    await withServer(app, async (base) => {
      const r = await post(base, '/api/stripe/webhook', payload, { 'stripe-signature': signed() });
      assert.equal(r.status, 200);
    });
    assert.equal(calls, 0);
  });

  test('webhook-pipeline imports nothing that can change users or billing', async () => {
    const fs = await import('node:fs');
    const src = fs.readFileSync('server/stripe/webhook-pipeline.ts', 'utf8');
    const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
    assert.deepEqual(imports.sort(), ['../stripe-webhook-payload', 'express', 'stripe'].sort());
  });
});

describe('retired endpoints', () => {
  for (const path of RETIRED_STRIPE_WEBHOOKS) {
    test(`${path}: signed and unsigned requests are 410, never processed`, async () => {
      await withServer(appWith(SECRET), async base => {
        assert.equal((await post(base,path,payload)).status,410);
        assert.equal((await post(base,path,payload,{'stripe-signature':signed()})).status,410);
      });
    });
  }
});

describe('non-webhook routes are unaffected by raw-body capture', () => {
  test('ordinary JSON routes still parse and do not get rawBody', async () => {
    const app = express();
    installBodyParsers(app);
    app.post('/api/books', (req, res) => res.json({ body: req.body, raw: Boolean(req.rawBody) }));
    await withServer(app, async (base) => {
      const r = await post(base, '/api/books', JSON.stringify({ title: 'x' }));
      assert.deepEqual(r.body, { body: { title: 'x' }, raw: false });
    });
  });
});
