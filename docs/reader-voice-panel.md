# Reader voice panel

## Scope

- Consolidated chapter narration at the top in the reader and private owner preview.
- A fixed mini-player shares the same speech controller and remains available when paused or scrolled away. Stop and section changes dismiss it.
- Voice/speed and browser limitations are in collapsed Settings. Existing per-user browser preferences remain unchanged.
- Previous/next section and supported voice commands remain available. The reader no longer shows the bottom duplicate Voice Controls panel or its Book Instructions exclusion notice.
- Navigation says “Section X of Y”; author chapter titles remain unchanged.
- Markdown is rendered and sanitized with DOMPurify (now a direct dependency). Only exact standalone leading title duplicates are hidden. Stored chapters, original exports, private-preview download HTML and server rendering are unchanged.
- Private preview retains its script-disabled iframe sandbox.

## Production inspection (read-only, 2026-11-15)

Book 79 has 16 stored sections: Front matter and Chapters 1–15. All 16 contain double-asterisk Markdown markers and asterisks. Sample openings confirmed bold subtitles and italic epigraphs, not missing text. Chapter openings repeat their stored title, explaining the display duplication.

No production rows were changed. Development/production schema comparison returned no diff before and after verification.

## Verification

- Final `npm test`: all 52 routine suites passed; no live provider tests ran.

- New `client/src/tests/reader-voice-panel.test.ts` discovers the companion DOM test suite through the routine runner. Covers Markdown and sanitization, exact-title removal, private iframe title removal, shared mini-player playback, section-change cancellation, per-user preferences and voice-command bookmarks.
- Updated prior narration, preview-finder and visual-reader assertions for the intentionally changed controls and “Section” labels.
- Server type-check and production build passed.
- Client type-check still reports 12 pre-existing unrelated errors: 2 in club-events-manager, 9 in author-analytics and 1 in reading-wrapped. None in changed application files.
- Browser fixture checks passed at 1280×800 and 390×844: top panel, collapsed settings, voice/speed persistence after reload, start, scroll, mini-player pause/resume/stop, section change cancellation, formatted text and no horizontal overflow.
- Private owner preview controls and mini-player were checked at both sizes; its complete scroll/pause/stop/section-change flow was exercised at 390px.
- Browser speech and authenticated API responses were mocked. This verifies UI behavior, not actual audible output or physical iPhone/Android behavior. All API mutations were intercepted; no test accounts or persistent records were created. Browser context was closed.

## Screenshot evidence

Testing screenshots:
- `rrmuz2`: desktop top panel.
- `6n41ea`: desktop expanded Settings.
- `4x8a9u`: 390px top panel.
- `rw2jjf`: 390px scrolled reader with fixed mini-player.
- `m09vh7`: 390px private preview controls.
- `ucb3bd`: 390px private preview paused mini-player.

No publish or merge is part of this batch.
