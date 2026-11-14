---
name: Audit remediation policies
description: User-approved Family Book access, contact email and seed-removal safeguards
---

Family Book: only founding members can see and add quotes. Any stored founding
author, reader or member flag, or lifetime membership, qualifies. Anonymous and
non-founding users receive 404 on reads and 403 on writes. Every new signup
currently gets founding status; this intentionally includes all current signups.

**Why:** the user specified this access policy after the audit. It does not grant
contributors ownership or permission to replace/delete other people's quotes.

**How to apply:** use one policy across book lists, direct access, exports,
contributions and real-time delivery. Do not infer founding status from a
membership number, title, client flag or platform-admin status alone.

A signed-in user must always be able to list their own books, whatever their platform role.

**Why:** the user explicitly required ownership-based access after a new account could create a book but was denied its own list.

**How to apply:** derive the owner from the session; never require an author flag or accept a supplied user ID for the own-books list.

Contact policy: use hello@milagro-nexus.com wherever the app displays/uses a
contact email, including contact, privacy, terms, email footers and Reply-To.
Keep the existing Gmail transport. Use it as Reply-To, not From, unless Gmail
is verified to send as that address; tell the user when it is not configured.

**Why:** the user explicitly chose this business address and sending constraint.

**How to apply:** address changes are a separate later batch, not authorization work.

Seed removal requires separate approval. Scope: the 163 identified fake accounts,
fake community posts and expired challenges. Keep a few clearly labeled example
books and propose one real current challenge with valid dates. Before deletion,
inspect seed ownership/authorship and links to real users, especially Family Book
quotes, comments/reactions on the owner's books and photo stories.
Preserve all Family Book quotes and real users' content by retaining or reassigning,
never cascading their deletion.

**Why:** the user explicitly required preservation and approval before cleanup.

**How to apply:** first produce exact per-table delete/keep/reassign counts and
export everything slated for deletion to App Storage under
`user-uploads/production/backups/seed-removal/`. A dry-run/export is not deletion
approval. This is a later batch; do not bundle cleanup into authorization changes.

The James Bond book club (ID 6) must be kept during seed removal.

**Why:** the user explicitly identified this club as content to preserve.

**How to apply:** exclude it from seed-removal candidates and deletion plans.

Seed-removal scope also includes seed clubs and distribution test books 76–78.
Preserve anything owned by or linked to real users, not only their authored
content. Treat owner-linked seeded clubs/attendance as a policy conflict to
surface for approval, not permission to delete or to reassign attribution.

**Why:** the user explicitly required real-user ownership/link preservation in
the dry-run request, alongside the removal targets.

**How to apply:** keep ambiguous records in the proposed counts; use exact
audited IDs, verify a private per-table export, and never execute the proposal
without separate approval.

The user explicitly approved exceptions for clubs 1–5 and ALL their synthetic
children, including owner-linked fixtures and orphan memberships, and for the
four seed event attendees/accounts previously held. Keep club 6 and all its
linked records. Confirmed disposable: the three trend-test accounts, intruder-001,
test-user-email-1750207452.261500, organizations 4–6 and 9, publisher organization 1.
The user subsequently confirmed the six formerly held user_17… accounts and UUID
account as disposable, including the UUID account's CV document. Keep book 22.

**Why:** the user resolved the dry-run scope questions; regeneration is still
not authorization for the agent to execute deletion.

**How to apply:** use separate preview/delete/verification files. The user's
production console supplies the transaction, rejects transaction-control
BEGIN/COMMIT/ROLLBACK, and normally runs only the statement at the cursor.
Keep all checks and deletes inside one indivisible DO statement and instruct
the user to select the whole batch. Procedural BEGIN/END is not transaction control.

Drift checks must be row-scoped to targets and their dependencies, plus the
explicit protected owner/books/chapters/quote collections/James Bond records.
Do not hash unrelated sessions, notifications, analytics or log rows.

**Why:** the user requires normal unrelated sign-ins not to invalidate cleanup.

**How to apply:** verify exact target IDs and full-row hashes; monitor incoming
references for new dependents without gating whole volatile tables. Preserve
the protected rows byte-for-byte and fail closed on relevant changes.
