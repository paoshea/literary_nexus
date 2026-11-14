import { test, afterEach, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { installDom } from "../client/src/tests/book-instructions-ui-helpers.mjs";
import { BrowserNarrator, narrationChunks, narrationRate, preferredVoice } from "../client/src/lib/browser-narration.ts";

const dom = installDom();
globalThis.DOMParser = dom.window.DOMParser;
const React = await import("react");
const { render, renderHook, fireEvent, screen, act, cleanup } = await import("@testing-library/react");
const directory = await mkdtemp(path.resolve("node_modules/.narration-test-"));
await build({
  stdin: {
    contents: `export { useSpeechSynthesis } from "./client/src/hooks/useSpeechSynthesis";
      export { ChapterNarrationControls } from "./client/src/components/chapter-narration-controls";
      export { VoiceReaderControls } from "./client/src/components/VoiceReaderControls";`,
    resolveDir: process.cwd(), loader: "tsx",
  },
  outfile: path.join(directory, "ui.mjs"), bundle: true, format: "esm",
  platform: "node", packages: "external", jsx: "automatic",
  alias: { "@": path.resolve("client/src") },
});
const { useSpeechSynthesis, ChapterNarrationControls, VoiceReaderControls } = await import(pathToFileURL(path.join(directory, "ui.mjs")));
const voice = (name, uri = name, lang = "en-US", isDefault = false) => ({ name, voiceURI: uri, lang, default: isDefault, localService: true });
function nativeFake(voices = []) {
  const target = new dom.window.EventTarget();
  return Object.assign(target, {
    spoken: [], cancels: 0, pauses: 0, resumes: 0, voices,
    getVoices() { return this.voices; },
    speak(utterance) { this.spoken.push(utterance); },
    cancel() { this.cancels++; },
    pause() { this.pauses++; },
    resume() { this.resumes++; },
  });
}
function setupHook(voices = []) {
  const synth = nativeFake(voices);
  window.speechSynthesis = synth;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  return synth;
}
afterEach(() => { cleanup(); localStorage.clear(); delete window.SpeechRecognition; });
after(async () => { await rm(directory, { recursive: true, force: true }); dom.window.close(); });
globalThis.localStorage = dom.window.localStorage;

test("3,200-word chapter is read completely once in bounded pieces, not one long utterance", () => {
  const text = Array.from({ length: 80 }, () => Array.from({ length: 40 }, (_, i) => `word${i}`).join(" ")).join("\n\n");
  const chunks = narrationChunks(text);
  assert.ok(chunks.length > 80);
  assert.ok(chunks.every(c => c.length <= 200));
  assert.equal(chunks.join(" "), text.replace(/\s+/g, " "));
  const synth = nativeFake();
  let status, ends = 0;
  const reader = new BrowserNarrator(synth, s => status = s, text => ({ text }));
  reader.speak(text, { onEnd: () => ends++ });
  let played = 0;
  while (status.isSpeaking) {
    assert.ok(played < 1000, "queue must terminate");
    synth.spoken.at(-1).onend();
    played++;
  }
  assert.equal(played, chunks.length);
  assert.deepEqual(synth.spoken.map(u => u.text), chunks);
  assert.equal(ends, 1);
});

test("HTML is spoken as text, entities decoded, scripts/styles excluded", () => {
  assert.deepEqual(narrationChunks("<p>Hello &amp; welcome.</p><p>Next<br>line.</p><script>secret()</script><style>bad</style>"),
    ["Hello & welcome.", "Next", "line."]);
});

test("stop and replacement ignore stale native end/error callbacks", () => {
  const synth = nativeFake();
  let status;
  const reader = new BrowserNarrator(synth, s => status = s, text => ({ text }));
  reader.speak("First\nSecond");
  const old = synth.spoken.at(-1);
  reader.stop();
  old.onend(); old.onerror({ error: "interrupted" });
  assert.equal(synth.spoken.length, 1);
  assert.equal(status.isSpeaking, false);
  reader.speak("Replacement");
  old.onend();
  assert.equal(synth.spoken.at(-1).text, "Replacement");
  assert.equal(status.isSpeaking, true);
});

test("pause at a paragraph boundary waits for resume; unexpected error is visible", () => {
  const synth = nativeFake();
  let status;
  const reader = new BrowserNarrator(synth, s => status = s, text => ({ text }));
  reader.speak("First\nSecond");
  reader.pause();
  synth.spoken[0].onend();
  assert.equal(synth.spoken.length, 1);
  assert.equal(status.isPaused, true);
  reader.resume();
  assert.equal(synth.spoken[1].text, "Second");
  synth.spoken[1].onerror({ error: "network" });
  assert.equal(status.isSpeaking, false);
  assert.match(status.error, /another device voice/);
});

test("a browser that never starts speech reports failure instead of staying stuck", async () => {
  const synth = nativeFake();
  let status;
  const reader = new BrowserNarrator(synth, s => status = s, text => ({ text }), 10);
  reader.speak("Silent browser");
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.equal(status.isSpeaking, false);
  assert.match(status.error, /did not start narration/);
  synth.spoken[0].onend();
  assert.equal(synth.spoken.length, 1);
});

test("natural language-matched default, saved voice preference, speed boundaries", () => {
  const voices = [voice("English", "en", "en-US", true), voice("Spanish Natural", "es", "es-ES"), voice("English Natural", "natural")];
  assert.equal(preferredVoice(voices, undefined, "en-GB").voiceURI, "natural");
  assert.equal(preferredVoice(voices, "en").voiceURI, "en");
  assert.equal(preferredVoice([], "missing"), null);
  assert.equal(narrationRate(0.1), 0.75);
  assert.equal(narrationRate(10), 1.5);
  assert.equal(narrationRate(NaN), 1);
});

test("preferences survive remount, stay account-scoped, and delayed voices restore the chosen voice", () => {
  const voices = [voice("Default", "default", "en-US", true), voice("Natural", "natural")];
  const synth = setupHook([]);
  const hook = renderHook(props => useSpeechSynthesis(props), { initialProps: { userId: "alice", scopeKey: "1:1" } });
  act(() => {
    synth.voices = voices;
    synth.dispatchEvent(new window.Event("voiceschanged"));
  });
  assert.equal(hook.result.current.currentVoice.voiceURI, "natural");
  act(() => { hook.result.current.setVoice(voices[0]); hook.result.current.setRate(1.25); });
  hook.unmount();
  const restored = renderHook(props => useSpeechSynthesis(props), { initialProps: { userId: "alice", scopeKey: "1:1" } });
  assert.equal(restored.result.current.rate, 1.25);
  assert.equal(restored.result.current.currentVoice.voiceURI, "default");
  act(() => restored.rerender({ userId: "bob", scopeKey: "1:1" }));
  assert.equal(restored.result.current.rate, 1);
  assert.equal(restored.result.current.currentVoice.voiceURI, "natural");
  assert.equal(localStorage.getItem("bookbridge:narration:bob"), null);
});

test("chapter/user changes, unmount, pagehide and beforeunload cancel speech", () => {
  const synth = setupHook();
  const hook = renderHook(props => useSpeechSynthesis(props), { initialProps: { userId: "alice", scopeKey: "1:1" } });
  act(() => hook.result.current.speak("First\nSecond"));
  const first = synth.spoken.at(-1);
  act(() => hook.rerender({ userId: "alice", scopeKey: "1:2" }));
  assert.equal(hook.result.current.isSpeaking, false);
  act(() => first.onend());
  assert.equal(synth.spoken.length, 1);
  for (const event of ["pagehide", "beforeunload"]) {
    act(() => hook.result.current.speak("Again"));
    act(() => window.dispatchEvent(new window.Event(event)));
    assert.equal(hook.result.current.isSpeaking, false);
  }
  act(() => hook.result.current.speak("Again"));
  act(() => hook.rerender({ userId: "bob", scopeKey: "1:2" }));
  assert.equal(hook.result.current.isSpeaking, false);
  act(() => hook.result.current.speak("Last"));
  const last = synth.spoken.at(-1);
  hook.unmount();
  const count = synth.spoken.length;
  act(() => last.onend());
  assert.equal(synth.spoken.length, count);
});

test("top narration and bottom Read share one session; voice commands is not labelled Listen", () => {
  const synth = setupHook([voice("Natural")]);
  window.SpeechRecognition = class { abort() {} stop() {} start() {} };
  function Reader() {
    const speech = useSpeechSynthesis({ userId: "alice", scopeKey: "1" });
    return React.createElement(React.Fragment, null,
      React.createElement(ChapterNarrationControls, { speech, content: "Hello\nWorld" }),
      React.createElement(VoiceReaderControls, { speech, content: "Hello\nWorld" }));
  }
  render(React.createElement(Reader));
  fireEvent.click(screen.getByRole("button", { name: "Voice Controls" }));
  assert.ok(screen.getByRole("button", { name: "Voice commands" }));
  assert.equal(screen.queryByRole("button", { name: "Listen", exact: true }), null);
  fireEvent.click(screen.getByRole("button", { name: "Listen to this chapter" }));
  assert.equal(synth.spoken.length, 1);
  assert.ok(screen.getByRole("button", { name: "Pause", exact: true }));
  fireEvent.click(screen.getByRole("button", { name: "Pause", exact: true }));
  assert.ok(screen.getByRole("button", { name: "Resume narration" }));
  fireEvent.click(screen.getByRole("button", { name: "Stop narration" }));
  assert.ok(screen.getByRole("button", { name: "Read", exact: true }));
  fireEvent.change(screen.getByLabelText("Speed"), { target: { value: "1.5" } });
  fireEvent.click(screen.getByRole("button", { name: "Read", exact: true }));
  assert.equal(synth.spoken.at(-1).rate, 1.5);
});

test("unsupported speech is explained, and obsolete voice promotions are removed", async () => {
  delete window.speechSynthesis;
  const hook = renderHook(() => useSpeechSynthesis({ userId: "alice" }));
  render(React.createElement(ChapterNarrationControls, { speech: hook.result.current, content: "Text" }));
  assert.ok(screen.getByText(/not supported by this browser/));
  const credit = await readFile("client/src/components/ai-credit-tracker.tsx", "utf8");
  const vip = await readFile("client/src/pages/vip-lounge.tsx", "utf8");
  assert.doesNotMatch(credit, /Voice AI Sessions|quotas\.voiceAISessions/);
  assert.doesNotMatch(vip, /voice learning|\/voice-ai/);
  const reader = await readFile("client/src/pages/book-reader.tsx", "utf8");
  assert.ok(reader.indexOf("<ChapterNarrationControls") < reader.indexOf("dangerouslySetInnerHTML"));
  assert.match(reader, /<VoiceReaderControls\s+speech=\{narration\}/);
  assert.match(reader, /book-reader-scroll min-w-0/);
  assert.match(reader, /"--reader-ink": getThemeStyles\(\)\.color/);
  const css = await readFile("client/src/components/chapter-narration.css", "utf8");
  assert.match(css, /\[data-radix-scroll-area-viewport\] > div\s*\{\s*display: block !important/);
  assert.match(css, /color: var\(--reader-ink\) !important/);
  assert.match(css, /\.reader-secondary-control\s*\{\s*background-color: hsl\(var\(--card\)\) !important;\s*color: hsl\(var\(--card-foreground\)\) !important/);
});
