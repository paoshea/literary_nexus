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

## Group B

Multer was already 2.0.0; updated to 2.5.0 and @types/multer 2.3.0.
No application API migration was needed. All 243 tests / 22 suites passed,
server types/build passed, client retained the same 12 errors.
Audit: all-tree 3 critical / 35 high / 17 moderate; omit-dev 2 / 32 / 10.
The Multer finding cleared.

Development browser/API smoke:
- Local signup/login, create book, My Books, Book Instructions save/reload/On:
  passed.
- Document and PNG uploads: 200; after reload, both downloads matched original
  SHA-256/bytes. Anonymous download 401; second disposable user 404 for both.
- Forged PNG rejected 400; no new object; staging directory unchanged.
- Notifications list, mark read and delete: passed.
- Reader Read button called speechSynthesis.speak with chapter text. Headless
  browser cannot verify audible playback.
- Landing and same-origin iframe rendered; development framing policy correct.
  The tester cannot directly observe the creator's Replit Preview pane.
- Two exact development objects removed and confirmed absent; both users,
  sessions, book, chapter, instructions, reading progress and notifications
  cleaned up. Independent development SQL confirmed no fixture users/books/
  chapters remained. Existing legacy files and production objects untouched.

Observations, not dependency regressions: UI creation uses public visibility
and offers no basic private-book selector; the home bell had no clickable size
(the notifications page works). Automatic AI tag suggestions showed an error
because the test guard blocks paid providers. No paid call was made. A workspace
restart caused a transient 502 during the test; the guarded workflow was restored.

## Group C1 — Nodemailer

Updated 7.0.3 to 10.5.0 (Node >=20, satisfied by the existing runtime).
The application send API did not need changes. New tests run the real email
writer with Nodemailer's JSON transport, verify content/attachment preservation,
and assert a rejected transport returns false. No SMTP connection is made.
Full routine tests/server types/build passed; client retained 12 existing errors.
Audit: all-tree 3 / 34 / 17; omit-dev 2 / 31 / 10 (critical/high/moderate).
The Nodemailer finding cleared.
