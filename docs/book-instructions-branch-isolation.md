# Branch isolation and final verification

## KDP recovery separation

Removed original commit `8c523654` from Book Instructions history by replaying
the later Book Instructions commits on its parent. This rewrites their hashes;
it does not merge either branch.

The dedicated `kdp-restart-recovery` branch starts at `domain-launch`, with:

- `d9b9c066`: cherry-picked recovery implementation formerly `8c523654`.
- `2ad089fb`: five recreated regression scenarios and test documentation.

`git merge-base --is-ancestor 8c523654 book-project-instructions` returns 1.
Neither the dedicated KDP tests nor its periodic recovery change is included
in Book Instructions. Pre-existing restart recovery in the common base is
not removed.

The KDP tests use real recovery code and Drizzle queries, a dedicated
connection with transaction-local temporary tables, a loopback fake bridge,
and captured notifications. No persistent schema edits or real KDP/AI calls.
All five requested cases passed; Node reports six including the parent test.
See that branch's `docs/kdp-restart-recovery-tests.md`.

## Separate task: repair pre-existing mobile header clipping

Do not repair this on Book Instructions. The header component matches both
`main` and `domain-launch`; the common stylesheet matches `domain-launch`.
The base frontend was served from the dedicated KDP branch, whose frontend
is identical to domain-launch, and inspected signed in at 390×844.

Base measurements: Notifications x=354.1–386.1, extending beyond document
client width 375; Profile starts at x=394, outside the 390px viewport.
After switching back and reloading the same signed-in session, Book Instructions
measured Notifications x=354.1–386.1 and Profile x=394.1–426.1, with the same
375px client width. The 0.1px difference is rounding-level. The isolated
account was deleted through the app endpoint and signed out afterward.
This reproduces the previously reported feature-branch failure without any
Book Instructions components. It is not caused by the On indicator or scope
notice.

Separate task scope: make mobile header utilities reachable at 390px and
360px without clipping; retain desktop layout and verify signed-in navigation.
No header repair or 360px post-fix check is included here because the user's
conditional instruction was to leave base defects out of this branch.

## Final checks on Book Instructions

- `npm test`: passed, all 11 routine suites; no live AI tests.
- `npx tsc --noEmit`: passed.
- `npx tsc -p tsconfig.client.json --pretty false`: failed with the same
  21 diagnostics in nine unchanged files listed in the pre-merge report.
  No errors in branch-changed client files.
- `npm run build`: passed, with bundle-size/Browserslist warnings.

Notification mismatch remains untouched. No merge or publish.
