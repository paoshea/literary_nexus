# Domain-launch release review

Compared with production source content at 2623a855. No publish, push, production
write, environment change, email or paid provider call was performed.

## Release scope and risk

| Area | Changes since production | Risk |
|---|---|---|
| Domain / public URLs | Shared host definitions; canonical APP_URL resolution with legacy aliases and runtime fallback; validated same-origin redirects; canonical links in email, marketing, social, payment, notification, writing-progress, reset-password, book-export and storage flows | Medium: unset/wrong canonical origin can send users to the wrong host |
| CORS / tenant routing | Replace reflected credentialed origins with trusted-origin allowlist; vary Origin; exclude first-party app hosts from organization-domain inference | Medium: unlisted cross-origin clients lose browser access; host classification affects tenant resolution |
| Auth / browser host detection | Redirect unregistered Replit Auth hosts to primary host rather than unknown-strategy500; shared hosted-domain recognition in auth hook, celebration, deployment verification and Safari cache helpers | Medium: custom-domain callbacks depend on linked domain and republish; local smoke does not prove external OAuth |
| Notifications | Match actual integer/sequence ID and required content schema; shared content/message normalization; update all direct writers including seeding, milestones, founding welcome, family/realtime and KDP notification paths; validate integer IDs; update notification client ID types | Medium: previously failing writes now work and may create previously missing notifications; owner-only main routes remain |
| Book Instructions storage/API | Per-book enabled flag, saved text, baseline version, length validation, ownership checks, stale-save409, delete cascade; optional baseline and no automatic opt-in | Medium: new private author data and authorization surface; table already exists in production |
| Book Instructions AI behavior | Request-isolated saved-instruction snapshots across providers, retries and multistage generation; saved rules win for book generation, current request wins in interactive tools; explicitly scoped exclusions; prevent instruction/AI payload response logging | Medium: changes prompt precedence when opted in; no paid generation was run in this release smoke |
| Book Instructions UI | Shared project workspace/settings, per-book selection, baseline editing, save/reload, On indicator, disable while retaining text, stale-draft handling and unsaved navigation warnings; refactored chat, generation, personality, writing and document tools; tagging/voice exclusion notices; App/navigation integration | Medium: new UI/state across multiple writing entry points |
| Uploads | Run authenticated/rate-limited multer before validator on document/media routes; media no longer uses document-only extension filter; validate disk file bytes; remove rejected disk uploads | Medium: multipart requests now reach disk and validator; 10MB/one-file limits retained. Existing disk storage is not a new durable object-store solution |
| Tests / dependencies / documentation | Safe npm runner discovers root node tests and client TS tests; new provider inventory, instruction policy/DB/UI, domain/CORS, notification exact-DDL and upload tests; remove obsolete destructive subscription suites; client tsconfig; jsdom and Testing Library dependencies/lockfile; merged documentation, memory and asset metadata | Low runtime risk; client type-check still has known existing errors |

No Stripe canonical/retirement behavior or security-guard implementation is
changed relative to production. No new paid-plan activation is included.
Universal founding/lifetime signup access remains intentional.

The complete changed-file manifest and patch accompany the chat report.

## Schema

Publish's own explainSchemaDiff returned success=true, hasDiff=false,
statementsToExecute=[], no destructive or compatibility warnings.
Expected production schema change: **none**.

shared/schema.ts changes describe existing production notifications and
book_instructions; they do not imply pending Publish DDL.

## Production configuration inventory (names and presence only)

Presence was checked through production/shared configuration metadata, without
printing values. "Set" does not establish validity. Runtime-managed entries were
explicitly identified; NODE_ENV is supplied by the production start command.

| Names | Production status | Effect if absent |
|---|---|---|
| APP_URL | Not set | Canonical links fall back to primary runtime domain, not necessarily custom domain |
| BASE_URL, FRONTEND_URL | Not set | Optional legacy APP_URL alternatives; fallback remains |
| CORS_ALLOWED_ORIGINS | Not set | Only built-in/configured/runtime hosts trusted; additional origins not allowed |
| VITE_APP_HOSTS | Not set | Optional extra build-time browser host recognition; built-in custom host remains |
| DATABASE_URL | Set, runtime managed | Database-backed app cannot operate without it |
| REPL_ID, REPLIT_DOMAINS | Set, runtime managed | Replit Auth client and host-specific callback strategies cannot initialize correctly |
| REPLIT_DEV_DOMAIN | Set, runtime managed | Optional development URL fallback unavailable; not a production canonical setting |
| NODE_ENV | Supplied by start command | Wrong mode could enable development-only behavior; do not override production command |
| PORT | Not explicitly set | Default application port used |
| ISSUER_URL | Not set | Built-in Replit OIDC issuer used |
| SESSION_SECRET | Set | Sessions fail without it; also current partner-credential encryption fallback |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | Set | Direct Google sign-in disabled if absent; presence does not verify authorized callbacks |
| OPENAI_API_KEY, ANTHROPIC_API_KEY, DEEPSEEK_API_KEY | Set | Corresponding AI providers fail/become unavailable without their key |
| OPEN_API_KEY | Not set | Optional alternate OpenAI candidate absent; primary key exists |
| GMAIL_USER, GMAIL_APP_PASSWORD | Set | Gmail delivery unavailable without both |
| OUTLOOK_USER, OUTLOOK_PASSWORD | Not set | Alternate Outlook transport unavailable; Gmail configured |
| SMTP_HOST, SMTP_USER, SMTP_PASSWORD | Not set | Alternate generic SMTP transport unavailable; Gmail configured |
| SMTP_PORT, SMTP_SECURE | Not set | Defaults used if generic SMTP later enabled |
| FROM_EMAIL | Not set | Email diagnostic reports unconfigured; existing transport sender fallback remains |
| STRIPE_SECRET_KEY | Set | Required even for server startup by current billing modules; no paid-plan use assumed |
| VITE_STRIPE_PUBLIC_KEY | Set | Stripe client UI cannot initialize without it |
| STRIPE_WEBHOOK_SECRET | Set | Missing/invalid configuration fails closed; last production verification returned500, configuration deferred |
| STRIPE_PRICE_READER_MONTHLY, STRIPE_PRICE_READER_YEARLY | Not set | Paid reader checkout mapping unavailable; not needed for current free access |
| STRIPE_PRICE_AUTHOR_MONTHLY, STRIPE_PRICE_AUTHOR_YEARLY | Not set | Paid author checkout mapping unavailable |
| STRIPE_PRICE_SELF_PUBLISHER_MONTHLY, STRIPE_PRICE_SELF_PUBLISHER_YEARLY | Not set | Paid self-publisher checkout mapping unavailable |
| STRIPE_PRICE_PUBLISHER_MONTHLY, STRIPE_PRICE_PUBLISHER_YEARLY | Not set | Paid publisher checkout mapping unavailable |
| PARTNER_CREDENTIALS_KEY | Not set | Falls back to SESSION_SECRET; do not rotate blindly against stored encrypted credentials |
| AMAZON_KDP_API_BASE, AMAZON_KDP_BRIDGE_API_KEY | Not set | Live KDP bridge unavailable; credential worker does not start without base URL |
| DRAFT2DIGITAL_API_BASE | Not set | Live Draft2Digital bridge unavailable |
| AMAZON_KDP_POLL_INTERVAL_MS, AMAZON_KDP_POLL_TIMEOUT_MS | Not set | Built-in polling defaults used |
| KDP_CREDENTIAL_REVERIFY_INTERVAL_MS, KDP_CREDENTIAL_REVERIFY_STARTUP_DELAY_MS | Not set | Built-in credential-worker timing defaults used |
| PARTNER_PUBLISH_DIGEST_INTERVAL_MS, PUBLIC_LISTINGS_CACHE_TTL_MS | Not set | Built-in digest and listing-cache defaults used |

NEON_DATABASE_URL, TESTING_STRIPE_SECRET_KEY and TESTING_VITE_STRIPE_PUBLIC_KEY
are also present but are not required by the active release runtime paths.
SNAPSHOT_UPDATE is a test-only switch, not a production requirement.
Vite's PROD flag is generated by the build, not a user secret.
Book Instructions and uploads add no credential requirement.

### Custom-domain checklist

1. Connect the custom domain in Publishing > Domains. Add the exact DNS A/TXT
   records provided there at the DNS provider; retain the verification TXT.
   Do not guess record targets. Confirm DNS and TLS verification.
2. Only then configure production APP_URL to the verified canonical origin.
   It is currently absent. No value was changed during this review.
3. Replit's documentation says linked custom domains support Replit Auth; a
   republish refreshes runtime-managed REPLIT_DOMAINS. Do not edit REPL_ID or
   REPLIT_DOMAINS manually. The app uses /api/callback on registered hosts.
4. Direct Google OAuth is separate: authorize the custom-origin callback
   /auth/google/callback in that OAuth client's configuration, retaining any
   still-used existing origins/callbacks. External OAuth settings were not accessible
   for verification, and the smoke used local login only.
5. CORS_ALLOWED_ORIGINS/VITE_APP_HOSTS are only needed for additional hosts not
   covered by the existing shared host configuration.

Deployment metadata reported no additional verified URLs. This is not a DNS
lookup or proof that the custom domain is ready; verify its status in Publishing.
No Replit Auth reinstall or migration is required by this release.

References:
https://docs.replit.com/features/publishing/custom-domains
https://docs.replit.com/features/auth-and-identity/authentication

## Signed-in development smoke

| Flow | Result | Production comparison |
|---|---|---|
| Local signup/login/logout | PASS; logout auth probe401 | No failure; external OAuth not tested |
| Create draft | PASS | No failure |
| TXT document / PNG media upload | PASS, both200 | Fixes the production-source middleware/filter defects |
| Instructions save/reload/On/disable | PASS; disabled text retained | New feature, not yet shipped in production |
| Notification list | FAIL403 | Pre-existing owner-only restriction |
| Notification individual/mark-all read | FAIL403; UI false-success toast | Pre-existing restriction and POST/PATCH mismatch; page unchanged from production source |
| Notification delete | FAIL/not implemented; DELETE returns SPA HTML and row remains | Pre-existing missing route, not a new regression |
| Reading heatmap | PASS, persisted | No failure |
| AI workflow templates | PASS, three templates, no executions | No failure |
| Non-admin email/provider/removed test routes | PASS403/403/404 | Security guards retained |

The test created one disposable local non-admin, draft, instruction record,
heatmap, welcome notification and two uploaded files. Final exact-ID cleanup
verified zero remaining user/session/book/chapter/instruction/heatmap/notification/
progress/mood rows and both files absent. No paid AI, email or production write.

The notification fix makes the welcome write succeed, so the existing unread
badge/list inconsistency is now visible (badge1, owner-only list empty).
Reading-progress and mood defects from earlier reports were outside this smoke.

## Automated checks and KDP scope

- npm test: 173 reported tests, 17 routine suites, all passed.
- Upload regression suite: 8 tests, real Express/multer disk-storage requests.
- Server/shared type-check: passed.
- Client type-check: unchanged 21 existing errors in nine unrelated files.
- Build: passed, existing bundle-size/Browserslist warnings.

The separate KDP recovery branch's scheduled repeat-recovery change and five-test
suite are **not merged**. Its two commits remain ahead of domain-launch.
However, production already includes the original one-time startup recovery:
server/distributionPartners.ts is unchanged relative to 2623a855 and the existing
startup call remains. It would be inaccurate to claim there is no KDP recovery
code anywhere in this release.
