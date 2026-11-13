# Dependency security batch

Base: main `b5317a41`. No publication or database migrations.

## Group A

Installed Express 4.22.3 (body-parser 1.20.9, path-to-regexp 0.1.13),
proxy-addr 2.0.8 and form-data 4.0.6 overrides, ws 8.23.0,
markdown-it 14.3.3, and mammoth 1.13.0.

Validation: 243 tests / 22 suites passed; server types passed; client types
retain the same 12 pre-existing errors; build passed.
New compatibility tests exercise the one-hop proxy IP policy and secure cookies,
signed-session WebSocket upgrades and anonymous rejection, DOCX conversion and
Markdown escaping. Existing security suites cover real route guards.

Audit (package findings, not unique advisories):

| Scope | Before C/H/M | After A C/H/M |
|---|---|---|
| Entire dependency tree | 5 / 41 / 19 | 3 / 36 / 17 |
| `--omit=dev` tree | 4 / 38 / 12 | 2 / 33 / 10 |

Cleared package findings: body-parser, express, form-data, linkify-it,
mammoth, markdown-it, path-to-regexp, proxy-addr, qs.
The old ws 7 copy inside html-pdf-node → Puppeteer remains; upgrading the direct
ws dependency does not replace this separate major.

`--omit=dev` includes browser libraries and is not equivalent to server reachability.
Final classification below separates these rather than labelling all production
dependencies as server code.

The development workflow temporarily uses tests/support/smoke-guard.cjs:
Nodemailer transport is mocked and paid AI/email HTTP endpoints are blocked.
This is never part of the deployment command.
