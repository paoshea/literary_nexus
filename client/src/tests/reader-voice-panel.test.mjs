import { test, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installDom, root } from "./book-instructions-ui-helpers.mjs";

const dom = installDom();
globalThis.DOMParser = window.DOMParser;
globalThis.localStorage = window.localStorage;
const React = await import("react");
const { render, renderHook, screen, within, fireEvent, act, cleanup } = await import("@testing-library/react");
const directory = await mkdtemp(path.join(root, "node_modules/.reader-voice-panel-"));
const outfile = path.join(directory, "entry.mjs");
await build({
  stdin: {
    contents: `export { renderReaderContent, preparePrivatePreviewHtml } from "./client/src/lib/reader-content";
      export { ChapterNarrationControls } from "./client/src/components/chapter-narration-controls";
      export { PrivatePreviewNarration } from "./client/src/components/private-preview-narration";
      export { useSpeechSynthesis } from "./client/src/hooks/useSpeechSynthesis";`,
    resolveDir: root, loader: "tsx",
  },
  outfile, bundle: true, platform: "node", format: "esm", packages: "external", jsx: "automatic",
  loader: { ".css": "empty" },
  alias: { "@": path.join(root, "client/src") },
  plugins: [{
    name: "fixture-auth",
    setup(b) {
      b.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({
        loader: "ts", contents: "export function useAuth(){ return {user:{id:'reader-fixture'}}; }",
      }));
    },
  }],
});
const { renderReaderContent, preparePrivatePreviewHtml, ChapterNarrationControls, PrivatePreviewNarration, useSpeechSynthesis } = await import(pathToFileURL(outfile).href);
const h = React.createElement;
const voices = [
  { voiceURI: "voice-a", name: "Voice A", lang: "en-GB", default: true },
  { voiceURI: "voice-b", name: "Voice B", lang: "en-GB", default: false },
];
function setupSpeech() {
  const synth = Object.assign(new window.EventTarget(), {
    spoken: [], cancels: 0, pauses: 0, resumes: 0,
    getVoices: () => voices,
    speak(utterance) { this.spoken.push(utterance); },
    cancel() { this.cancels++; },
    pause() { this.pauses++; },
    resume() { this.resumes++; },
  });
  window.speechSynthesis = synth;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  return synth;
}
afterEach(() => { cleanup(); localStorage.clear(); delete window.SpeechRecognition; });
after(async () => { await rm(directory, { recursive: true, force: true }); dom.window.close(); });

test("display renders imported Markdown, removes only exact leading title, retains subtitles and later titles", () => {
  const source = "CHAPTER 2\n\n**The Lads Are Coming**\n\n*An epigraph.*\n\nCHAPTER 2";
  const rendered = renderReaderContent(source, "CHAPTER 2");
  const doc = new DOMParser().parseFromString(rendered, "text/html");
  assert.equal(doc.querySelector("strong").textContent, "The Lads Are Coming");
  assert.equal(doc.querySelector("em").textContent, "An epigraph.");
  assert.equal(doc.body.textContent.match(/CHAPTER 2/g).length, 1);
  assert.ok(doc.body.firstElementChild.querySelector("strong"));
  assert.match(source, /^CHAPTER 2/);
  assert.match(renderReaderContent("Chapter 2\n\nBody", "CHAPTER 2"), /Chapter 2/);
  assert.match(renderReaderContent("CHAPTER 2 and the story begins", "CHAPTER 2"), /and the story begins/);
  assert.match(renderReaderContent("CHAPTER 2\nThe story begins", "CHAPTER 2"), /CHAPTER 2/);
});

test("legitimate HTML survives while scripts, event attributes and unsafe URLs do not", () => {
  const html = renderReaderContent('<h2>Opening</h2><p><em>Kept</em> <strong>bold</strong></p><script>alert(1)</script><img src=x onerror="alert(1)"><a href="javascript:alert(1)">bad</a>');
  const doc = new DOMParser().parseFromString(html, "text/html");
  assert.equal(doc.querySelector("h2").textContent, "Opening");
  assert.equal(doc.querySelector("em").textContent, "Kept");
  assert.equal(doc.querySelector("script"), null);
  assert.equal(doc.querySelector("[onerror]"), null);
  assert.equal(doc.querySelector("a").getAttribute("href"), null);
});

test("private iframe display removes only repeated opening title, leaving source and styled document intact", () => {
  const source = '<!doctype html><html><head><style>p { line-height: 1.6; }</style></head><body><section><h2>CHAPTER 2</h2><p>CHAPTER 2</p><p><strong>The Lads Are Coming</strong></p><p>CHAPTER 2</p></section></body></html>';
  const doc = new DOMParser().parseFromString(preparePrivatePreviewHtml(source), "text/html");
  assert.equal(doc.querySelector("section").children.length, 3);
  assert.equal(doc.querySelector("strong").textContent, "The Lads Are Coming");
  assert.ok(doc.querySelector("style"));
  assert.equal((source.match(/CHAPTER 2/g) || []).length, 3);
});

test("top controls and fixed mini-player share pause/resume/stop; paused player remains and section changes stop", () => {
  const synth = setupSpeech();
  function Fixture({ section }) {
    const speech = useSpeechSynthesis({ userId: "reader-fixture", scopeKey: String(section) });
    return h(ChapterNarrationControls, { speech, content: "First sentence.", title: `Section ${section}` });
  }
  const view = render(h(Fixture, { section: 1 }));
  assert.equal(screen.queryByLabelText("Narration mini-player"), null);
  assert.equal(screen.getByText("Settings").parentElement.open, false);
  assert.equal(screen.getByRole("button", { name: "Previous section" }).disabled, true);
  fireEvent.click(screen.getByRole("button", { name: "Listen" }));
  assert.equal(synth.spoken.length, 1);
  let mini = screen.getByLabelText("Narration mini-player");
  assert.ok(mini.classList.contains("narration-mini-player"));
  fireEvent.click(within(mini).getByRole("button", { name: "Pause narration" }));
  assert.equal(synth.pauses, 1);
  mini = screen.getByLabelText("Narration mini-player");
  assert.ok(within(mini).getByText("Paused"));
  fireEvent.click(within(mini).getByRole("button", { name: "Resume narration" }));
  assert.equal(synth.resumes, 1);
  fireEvent.click(within(mini).getByRole("button", { name: "Stop narration" }));
  assert.equal(screen.queryByLabelText("Narration mini-player"), null);
  fireEvent.click(screen.getByRole("button", { name: "Listen" }));
  view.rerender(h(Fixture, { section: 2 }));
  assert.equal(screen.queryByLabelText("Narration mini-player"), null);
});

test("voice and speed survive hook remount for the same account, not another account", () => {
  setupSpeech();
  const hook = renderHook(() => useSpeechSynthesis({ userId: "reader-fixture" }));
  act(() => { hook.result.current.setVoice(voices[1]); hook.result.current.setRate(1.25); });
  hook.unmount();
  const next = renderHook(() => useSpeechSynthesis({ userId: "reader-fixture" }));
  assert.equal(next.result.current.currentVoice.voiceURI, "voice-b");
  assert.equal(next.result.current.rate, 1.25);
  next.unmount();
  const other = renderHook(() => useSpeechSynthesis({ userId: "another-reader" }));
  assert.equal(other.result.current.rate, 1);
  assert.equal(other.result.current.currentVoice.voiceURI, "voice-a");
});

test("private preview previous/next and selected dropdown use the shared session and mini-player", () => {
  setupSpeech();
  render(h(PrivatePreviewNarration, { bookId: "79", html: "<section><h2>Front matter</h2><p>Introduction.</p></section><section><h2>CHAPTER 1</h2><p>Story.</p></section>" }));
  assert.equal(screen.getByRole("button", { name: "Previous section" }).disabled, true);
  fireEvent.click(screen.getByRole("button", { name: "Listen" }));
  assert.ok(screen.getByLabelText("Narration mini-player"));
  fireEvent.click(screen.getByRole("button", { name: "Next section" }));
  assert.equal(screen.queryByLabelText("Narration mini-player"), null);
  assert.equal(screen.getByRole("combobox", { name: "Choose a section to listen to" }).value, "1");
  assert.ok(screen.getByText("Section 2 of 2"));
  assert.equal(screen.getByRole("button", { name: "Next section" }).disabled, true);
  fireEvent.click(screen.getByRole("button", { name: "Previous section" }));
  assert.ok(screen.getByText("Section 1 of 2"));
});

test("voice commands remain available with bookmark support and no reader exclusion label", () => {
  setupSpeech();
  let recognition, bookmarks = 0;
  window.SpeechRecognition = class {
    constructor() { recognition = this; }
    start() {}
    stop() {}
    abort() {}
  };
  function Fixture() {
    const speech = useSpeechSynthesis();
    return h(ChapterNarrationControls, { speech, content: "Story.", onBookmark: () => bookmarks++ });
  }
  render(h(Fixture));
  assert.equal(screen.queryByText("Book Instructions don’t apply here"), null);
  fireEvent.click(screen.getByRole("button", { name: "Voice commands", hidden: true }));
  act(() => recognition.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "bookmark" }], { isFinal: true })] }));
  assert.equal(bookmarks, 1);
});

test("reader has one top narration panel and Section X of Y display numbering", async () => {
  const reader = await readFile(path.join(root, "client/src/pages/book-reader.tsx"), "utf8");
  assert.equal((reader.match(/<ChapterNarrationControls/g) || []).length, 1);
  assert.doesNotMatch(reader, /<VoiceReaderControls/);
  assert.match(reader, /Section \{currentChapter \+ 1\} of/);
  assert.match(reader, /onBookmark=\{createBookmark\}/);
  const css = await readFile(path.join(root, "client/src/components/chapter-narration.css"), "utf8");
  assert.match(css, /\.narration-mini-player\s*\{[^}]*position: fixed/s);
});
