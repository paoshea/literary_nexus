# Security hotfix review

**Update:** the later Stripe hardening and approved development smoke test are
reported in `hotfix-stripe-review.md`. The unsigned-webhook findings below describe
the original base audit and have now been addressed by the signature/410 changes.

## Provenance and boundaries

- Base: main, `c781c9cc`. User explicitly approved this fallback.
- **Live deployment Git SHA is unverified.** Build metadata identifies
  `c251e33b-4bde-41bc-8d31-14733306711d`, not a Git SHA.
- `c6356abf` is an ancestor of main; the four subsequent commits change only
  Mobile_Strategy.md and MOBILE_IMPLEMENTATION_SCOPE.md.
- No feature branch merge, publish, app restart, paid provider call, email,
  database DDL or database write is part of this hotfix verification.
- Publish schema approval is limited by the user to the additive
  `book_instructions` table. This patch changes no schema declarations.

## Removed identity overrides (locations in the base)

- server/routes.ts:20959: removed the entire init-tier-notification-templates
  handler; its `x-test-mode` branch fabricated a platform administrator.
- server/routes.ts:21301: removed the entire tier-specific test handler,
  including its fabricated user and body-supplied subscription-tier override.
- server/userMapping.ts:9–16: removed the test-user-to-real-user mapping.
- server/routes.ts:10382–10389: removed the mood-entry hard-coded owner identity;
  now requires authentication and uses the session user.
- The later duplicate custom-field/favorites test handlers used a fixed/default
  user ID. They now use the session user, behind the development-admin policy.
- Removed duplicate unauthenticated favorites create/list handlers. The existing
  authenticated create/list handlers use session identity, not supplied user IDs.
- server/routes.ts:20298: removed referral conversion route. Repository searches
  found no client, mobile, script, or webhook caller. External consumers cannot
  be ruled out without external configuration. Signup's internal referral
  pipeline remains unchanged and uses the created user's ID.
- `isAuthenticatedWithBypass` remains a compatibility wrapper around normal
  authentication. A behavioral equivalence test covers anonymous, signed-in,
  restored session, expired/nonexpired token, and forged-header cases.
- Search found no further request header/query/body switches fabricating an
  authenticated identity. Standalone seeding/test fixtures are not authentication
  bypasses and were not executed.

## Registration and authorization

`securedRegistration` is an Express registration facade used after session/auth
setup, before application routes. It does not mutate Express internals.
Development/test/seed/provider-probe declarations are not registered in
production. A URL fence returns JSON 404 before wildcard SPA and parameterized
routes can intercept them. In development both the fence and registration
require an authenticated platform administrator checked against stored authority,
not subscription tier, headers, query parameters or request body.

Database diagnostic routes remain registered in production with authenticated
platform-admin protection. Provider probes no longer return key fragments or
raw provider error messages. The AI-systems router now requires authentication.
Reading heatmap and mood-entry writes now require authentication and session IDs.
Document/media upload handlers now require authentication before accepting files.
Subscription seed/cleanup/test routes also have explicit nonproduction/admin
guards because they are registered on their own router.

## Inventory and unresolved risks

Run `node --import tsx scripts/audit-hotfix-routes.mjs` for the complete base
inventory, including methods, paths, base locations, existing guard evidence,
potential-effect call evidence and classifications. Every literal registration,
including duplicates and unmounted modules, is included. The live SHA remains
unverified, so **base presence is not claimed as confirmed live presence**.

**Do not treat this as a clean security bill for the whole application.**
Main includes unsigned payment webhook handlers (notably
`/api/stripe/webhook` and `/api/stripe-webhook`). Their payment behavior and
signature/body-parser setup need a focused review; this patch does not silently
change payment handling. The inventory labels these unresolved rather than
pretending they are signed public endpoints.

Public book/chapter/download access and some aggregate/status endpoints need
an explicit access policy; inventory labels uncertain cases UNSURE. Existing
authentication alone does not prove object ownership, including favorites
delete/use and AI-system resources. These broader ownership checks are not
claimed complete.

## Abuse investigation

The prior read-only production investigation searched retained logs from
2026-10-14 01:59:44 UTC to 2026-11-13 01:59:44 UTC. Named test routes and broader
test/debug/dev/seed/diagnostic filters returned no matching entries, without
truncation. August 29–October 14 is outside the available retention.

Production notifications, ai_usage_logs, email_deliveries and activity_logs
contained no rows dated August 29 onward at query time. These are not complete
provider billing/delivery ledgers or reliable route-attribution records.
SMTP provider send logs were not accessible; initialization messages do not
prove email sends. Direct provider probes may bypass AI usage logging. No
conclusion that abuse or paid calls never occurred is justified.

## Verification and propagation

`node --import tsx --test tests/security-hotfix.test.mjs` runs isolated Express
HTTP tests and source-derived handlers. No application startup, database,
provider or SMTP module is imported by the test harness.

Tests cover all diagnostic declarations in the main routes file, production
unregistration/404, unauthorized development requests, forged test flags,
stored-admin checks, removed routes, actual favorites create identity handling,
and the actual authentication wrapper behavior.

After approval: cherry-pick the isolated fix onto domain-launch; rebase active
Book Instructions, notification-schema-fix and KDP-recovery branches onto the
updated base; resolve registration/route conflicts; run these regression tests
on each. Historical backup branches should not be silently rewritten. No
propagation or merge has been performed.

## Verification results

- Nine security test groups passed. These make loopback HTTP requests over
  the diagnostic inventory with fixture identities and inert handlers; production
  denies all of them without registering the real handlers.
- Combined safe test run: 16 reported tests passed (security, digest timezone,
  sidebar coverage). Obsolete subscription suites were not run.
- Server/shared TypeScript check passed.
- Production build passed (existing bundle-size/Browserslist warnings).
- This is not a real signed-in browser test or a provider/delivery test.
- The full generated inventory is committed at `docs/hotfix-route-inventory.md`.
- Exact full diff: `git diff c781c9cc hotfix-test-routes`.
