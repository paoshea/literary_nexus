# Browser chapter narration

## Scope

This change is browser-only. It adds no provider calls, email, server routes,
dependencies, tables, migrations, or stored audio. Server voice/audiobook tools
remain unavailable. The Voice AI Sessions quota and VIP Lounge voice promotion
are removed.

## Where to listen

On `/book-reader/:bookId` and `/books/:bookId/read`, **Listen to this chapter**
appears below the chapter heading, before its text. The existing bottom
**Voice Controls → Read** panel remains. Both controls use the same speech hook
instance and queue, so either can pause, resume, or stop the same playback.
**Voice commands** is the separately labelled microphone control.

All signed-in users with access to the book can use narration; it is not a paid
or author-only feature. Empty books do not mount these controls.

On small screens the existing reader sidebar opens with **Contents** and closes
with **Close contents**, leaving room for the chapter and narration controls.

## Playback

- The chapter is converted to plain text, including decoding HTML entities and
  excluding script/style contents.
- Paragraph boundaries are preserved. Long paragraphs are further split at
  sentence or word boundaries into utterances of at most 200 characters.
- Only one utterance is submitted at a time. Its end event advances the queue.
  This avoids relying on one very long native speech utterance.
- A generation token ignores late callbacks after Stop, replacement playback,
  chapter changes, account changes, or unmount.
- Changing chapter, leaving the reader, `pagehide`, and `beforeunload` cancel
  narration. The bottom microphone panel is remounted on chapter changes so it
  cannot keep listening with an old chapter's content.
- Errors are visible; the app does not silently substitute another provider or
  claim an audio file was generated.
- If the browser emits no speech-start event within 15 seconds, playback is
  cancelled and an error asks the reader to try another voice or keep the page
  in the foreground. This is failure reporting, not a background-playback hack.
- There is no paragraph highlighting or auto-scrolling in this batch.

## Voice and speed

The picker lists voices supplied by the browser/device, including voices that
arrive asynchronously through `voiceschanged`. A saved voice takes precedence.
Otherwise, the default-selection heuristic prefers a language-matched voice
whose name includes Natural, Neural, Enhanced or Premium, then falls back to a
language-matched/default available voice. Those names are hints, not a guarantee
of voice quality.

Speeds are **0.75x, 1x, 1.25x and 1.5x**. The hook also clamps voice-command speed
changes to that range. Changing voice or speed stops current playback; the next
Listen/Read uses the new setting.

Preferences use browser localStorage at
`bookbridge:narration:<encoded-user-id>`. Only a voice URI and speed are stored,
not manuscript text. Different accounts have separate preferences. Reloads and
later sessions in the same browser retain them, unless browser storage is
disabled, cleared, or discarded by a private-browsing session. No cross-device
sync is claimed. A voice unavailable on this device falls back to an available
voice.

## Platform limitations

Speech starts from a user action. Available voices, quality, actual pause/resume
behavior and native audio support depend on the browser and operating system.
Some device voices use the browser/OS vendor's online speech service; the app
does not call an AI provider or consume app AI credits.

The app does not cancel merely because the tab becomes hidden, but it cannot
guarantee continued playback after dimming/locking a phone or backgrounding the
browser. There is no wake-lock, hidden-audio, periodic resume or other workaround.
Desktop Chromium or a mobile-sized viewport does not prove real Edge, Safari,
iPhone, Android, or screen-lock behavior.

## Automated checks

`tests/narration-polish.test.mjs` is discovered by `npm test`. Its ten tests cover:

1. Complete, ordered, non-duplicated playback of a 3,200-word chapter with a
   mocked native speech engine.
2. HTML/entity conversion and script/style exclusion.
3. Stop/replacement and stale native callbacks.
4. Pause at a chunk boundary, resume, and visible speech errors.
5. Voice defaults, saved-voice precedence and speed limits.
6. Preference persistence, account isolation and asynchronous voice discovery.
7. Chapter/account changes, unmount, pagehide and beforeunload cancellation.
8. Shared top/bottom state, renamed microphone control, and selected speed.
9. Unsupported-browser notice, removal of misleading references and placement
   of the top control, plus scoped mobile-width/reader-ink styling guards.
10. Visible failure when a native engine never starts speaking.

These tests verify application behavior, not audible output or a physical
device's background playback.

Validation on this branch:

- `npm test`: all 47 routine suites passed; no live provider suites run.
- `npm run check`: passed.
- `npx tsc -p tsconfig.client.json --noEmit`: 12 existing errors in unchanged
  files: `club-events-manager.tsx` (2), `author-analytics.tsx` (9),
  `reading-wrapped.tsx` (1). No narration-file errors.
- `npm run build`: passed, with existing bundle-size/dynamic-import warnings.
- Schema, migration, dependency and deployment configuration diff: empty.

The browser pass used Chromium 157 on Linux with API-mocked normal-reader data;
there were no real account or book records to clean up. It verified the shared
controls, preference restoration, chapter/navigation cancellation, microphone
label, mobile Contents drawer, no-voices fallback, unsupported and error states.
Native voices appeared asynchronously, but the environment did not start native
speech after a user gesture. Mocked speech was used only for deterministic UI
checks, not as proof of audible output.

Real Chrome/Edge/Safari long-form audio, iPhone Safari, Android Chrome and
screen-dimming/locking behavior remain unverified. Mobile viewport screenshots
are not physical-device tests.

Final screenshots and layout checks are reported with delivery. This branch is
not committed or published by the agent; the user will commit from the Git pane.

The focused browser recheck confirmed the top card and chapter text fit at
390px and 360px without clipping, in light and blue-hour themes. Narration-card
text in the 360px blue-hour check measured at least 5.58:1 contrast. The native
no-start alert appeared after 15 seconds and cancelled the silent native queue.
Residual footer contrast was subsequently corrected with explicit opaque theme
pairs and reading-ink colours; that small footer-only follow-up was covered by
the source regression guard and final routine suite/build, not another browser
pass.
