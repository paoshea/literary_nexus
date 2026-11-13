#!/usr/bin/env node
/**
 * Regression tests for custom-domain readiness:
 *   - canonical APP_URL resolution + validation (emails, share links)
 *   - trusted-host / request-origin handling for old and new hostnames
 *   - client "external browser" host classification
 *   - credentialed CORS allowlist
 *   - organization tenant resolution ignores BookBridge's own hostnames
 *   - no outgoing link is built from the request Host header
 *
 * No network, database or Stripe calls.
 *
 * Run:  node --import tsx tests/custom-domain-readiness.test.mjs
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';

const appUrl = await import('../server/config/app-url.ts');
const hosts = await import('../shared/app-hosts.ts');
const { corsAllowlist } = await import('../server/middleware/cors.ts');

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

// ---------------------------------------------------------------------------
describe('organization tenant resolution on BookBridge hostnames', async () => {
  const { resolveTenant } = await import('../server/middleware/tenantContext.ts');
  const { organizationService } = await import('../server/services/organizationService.ts');

  async function resolveWith(host, env = {}) {
    const calls = [];
    const saved = { bySlug: organizationService.getOrganizationBySlug, byDomain: organizationService.getOrganizationByDomain };
    const savedEnv = { ...process.env };
    organizationService.getOrganizationBySlug = async (slug) => { calls.push(['slug', slug]); return { id: 99, slug }; };
    organizationService.getOrganizationByDomain = async (d) => { calls.push(['domain', d]); return null; };
    Object.assign(process.env, env);
    try {
      const req = { get: (h) => (h.toLowerCase() === 'host' ? host : undefined), headers: {}, query: {}, user: undefined };
      await new Promise((resolve) => resolveTenant(req, {}, resolve));
      return { tenant: req.tenant, calls };
    } finally {
      organizationService.getOrganizationBySlug = saved.bySlug;
      organizationService.getOrganizationByDomain = saved.byDomain;
      for (const k of Object.keys(process.env)) if (!(k in savedEnv)) delete process.env[k];
      Object.assign(process.env, savedEnv);
    }
  }

  test('the custom domain never resolves an organization by slug ("bookbridge")', async () => {
    const r = await resolveWith(NEW_HOST);
    assert.deepEqual(r.calls, []);
    assert.equal(r.tenant, undefined);
  });

  test('the Replit deployment host is not treated as a tenant domain either', async () => {
    const r = await resolveWith(OLD_HOST.toLowerCase(), { REPLIT_DOMAINS: OLD_HOST });
    assert.deepEqual(r.calls, []);
  });

  test('an unrelated host (an organization white-label domain) still resolves as before', async () => {
    const r = await resolveWith('books.somepublisher.com');
    assert.deepEqual(r.calls, [['domain', 'books.somepublisher.com'], ['slug', 'books']]);
    assert.equal(r.tenant.id, 99);
  });
});

// ---------------------------------------------------------------------------
describe('outgoing links are never built from the request Host header', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'cv-tests') walk(p); }
      else if (p.endsWith('.ts')) files.push(p);
    }
  })('server');
  // Allowed: auth strategy selection / logout (Replit Auth is per-host by design),
  // tenant middleware, the URL helper itself, and the unused legacy production.ts.
  const allowed = new Set(['server/replitAuth.ts', 'server/security/frame-policy.ts', 'server/middleware/tenantContext.ts', 'server/config/app-url.ts', 'server/production.ts']);

  test('no req.protocol/req.get("host")/req.hostname URL building outside the allowlist', () => {
    const offenders = [];
    for (const f of files) {
      if (allowed.has(f)) continue;
      const src = fs.readFileSync(f, 'utf8');
      if (/req\.protocol|req\.get\(\s*['"]host['"]\s*\)|req\.hostname|req\.headers\.host\b/.test(src)) offenders.push(f);
    }
    assert.deepEqual(offenders, []);
  });

  test('no email or share link points at bookbridge.app or a dev domain', () => {
    const offenders = [];
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8');
      // Auth host selection is deliberately dev-only and is covered by broken-features.test.mjs.
      if (/https?:\/\/bookbridge\.app/.test(src) ||
          (/REPLIT_DEV_DOMAIN\s*\?/.test(src) &&
           !['server/config/app-url.ts', 'server/security/frame-policy.ts'].includes(f))) offenders.push(f);
    }
    assert.deepEqual(offenders, []);
  });
});
