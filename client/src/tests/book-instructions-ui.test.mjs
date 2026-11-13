import { test, beforeEach, afterEach, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { installDom, bundleUi, root } from "./book-instructions-ui-helpers.mjs";

const dom = installDom();
const React = await import("react");
const { render, screen, fireEvent, waitFor, cleanup, act } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const { ui, dispose } = await bundleUi();
const h = React.createElement;
const help = "Instructions guide the AI's writing but aren't guaranteed — check output for strict rules like word counts.";
const originalFetch = globalThis.fetch;
const nativeReplace = window.history.replaceState;
let preference, requests, conflict, failGet, client, confirmCalls, confirmed;
const initial = () => ({ bookId: 7, enabled: false, instructions: "Keep Mira's viewpoint.", updatedAt: null, baselineVersion: null });

beforeEach(() => {
  nativeReplace.call(window.history, null, "", "/ai-assistant");
  preference = initial();
  requests = [];
  conflict = false;
  failGet = false;
  confirmed = true;
  confirmCalls = [];
  window.confirm = (message) => { confirmCalls.push(message); return confirmed; };
  client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } });
  globalThis.fetch = async (url, options = {}) => {
    const method = options.method ?? "GET";
    const body = options.body ? JSON.parse(options.body) : undefined;
    requests.push({ url, method, body, credentials: options.credentials });
    if (url === "/api/book-instruction-projects") return Response.json([{ id: 7, title: "Copper Lighthouse" }, { id: 8, title: "Winter Birds" }]);
    assert.match(String(url), /^\/api\/books\/[78]\/instructions$/);
    if (method === "GET") return failGet ? Response.json({ message: "Unavailable" }, { status: 503 }) : Response.json(preference);
    assert.equal(method, "PUT");
    if (conflict) return Response.json({ message: "Book Instructions changed elsewhere — reload?" }, { status: 409 });
    preference = { ...preference, enabled: body.enabled, instructions: body.instructions, baselineVersion: body.baselineVersion, updatedAt: "2026-11-12T16:03:21.123Z" };
    return Response.json(preference);
  };
});
afterEach(() => { cleanup(); client.clear(); globalThis.fetch = originalFetch; });
after(async () => { await dispose(); dom.window.close(); });

function mount(element = h(ui.BookInstructionSettings, { bookId: 7 })) {
  return render(h(QueryClientProvider, { client }, element));
}
const textbox = () => screen.getByRole("textbox", { name: "Instructions for AI collaborators" });
const saveButton = () => screen.getByRole("button", { name: "Save instructions" });
const edit = (text) => fireEvent.change(textbox(), { target: { value: text } });
const puts = () => requests.filter((request) => request.method === "PUT");
async function ready() { await screen.findByRole("textbox"); }
async function save() { fireEvent.click(saveButton()); await screen.findByText("Instructions saved."); }

test("saved On indicator never follows unsaved enabled/disabled drafts; exact help is visible", async () => {
  mount();
  await ready();
  assert.ok(screen.getByText(help));
  assert.equal(screen.queryByText("Book Instructions: On"), null);
  fireEvent.click(screen.getByRole("switch"));
  assert.equal(screen.queryByText("Book Instructions: On"), null);
  await save();
  assert.ok(screen.getByText("Book Instructions: On"));
  fireEvent.click(screen.getByRole("switch"));
  assert.ok(await screen.findByText("Book Instructions: On"));
  await save();
  assert.equal(screen.queryByText("Book Instructions: On"), null);
  assert.equal(puts()[0].body.expectedUpdatedAt, null);
  assert.equal(puts()[1].body.expectedUpdatedAt, "2026-11-12T16:03:21.123Z");
  assert.ok(requests.every((request) => request.credentials === "include"));
});

test("hostile script/HTML instructions stay inert literal textarea text across fetch, edit and save", async () => {
  const hostile = '<script>window.__instructionExecuted = true</script><img src=x onerror="window.__instructionExecuted=true">';
  preference.instructions = hostile;
  mount(); await ready();
  assert.equal(textbox().value, hostile);
  edit(`${hostile}\nKeep the exact words.`);
  await save();
  assert.equal(puts()[0].body.instructions, `${hostile}\nKeep the exact words.`);
  assert.equal(document.querySelector("script"), null);
  assert.equal(document.querySelector("img"), null);
  assert.equal(window.__instructionExecuted, undefined);
});

test("baseline is explicit, versioned only on adoption, preserved through manual edits and disabled saves", async () => {
  preference.instructions = "";
  mount(); await ready();
  assert.equal(puts().length, 0);
  assert.equal(textbox().value, "");
  fireEvent.click(screen.getByRole("button", { name: "Use optional baseline" }));
  assert.equal(textbox().value, ui.DEFAULT_BOOK_INSTRUCTIONS);
  assert.equal(screen.queryByText("Book Instructions: On"), null);
  assert.equal(puts().length, 0);
  edit(`${textbox().value}\nMy own addition.`);
  await save();
  assert.equal(puts()[0].body.baselineVersion, ui.BOOK_INSTRUCTIONS_BASELINE_VERSION);
  assert.equal(puts()[0].body.baselineVersion, "1");
  fireEvent.click(screen.getByRole("switch"));
  await save();
  assert.equal(puts()[1].body.baselineVersion, "1");
  assert.match(puts()[1].body.instructions, /My own addition/);
});

test("existing custom instructions never silently adopt baseline; baseline replacement needs consent", async () => {
  preference.updatedAt = "2026-11-11T09:12:33.421Z";
  mount(); await ready();
  confirmed = false;
  fireEvent.click(screen.getByRole("button", { name: "Use optional baseline" }));
  assert.equal(textbox().value, initial().instructions);
  edit("An author's custom rules.");
  await save();
  assert.equal(puts()[0].body.baselineVersion, null);
  assert.equal(puts()[0].body.expectedUpdatedAt, "2026-11-11T09:12:33.421Z");
});

test("409 preserves draft, blocks overwrite/retry, confirms reload, and uses newly fetched CAS token", async () => {
  preference.enabled = true;
  preference.updatedAt = "old-token";
  mount(); await ready();
  edit("Unsaved private draft.");
  conflict = true;
  fireEvent.click(saveButton());
  await screen.findByText("Book Instructions changed elsewhere — reload?");
  assert.equal(textbox().value, "Unsaved private draft.");
  assert.equal(saveButton().disabled, true);
  assert.equal(puts().length, 1);
  edit("Still my draft.");
  assert.equal(saveButton().disabled, true);
  confirmed = false;
  const reload = screen.getByRole("button", { name: "Reload saved instructions" });
  const count = requests.length;
  fireEvent.click(reload);
  assert.equal(requests.length, count);
  assert.equal(textbox().value, "Still my draft.");
  confirmed = true;
  failGet = true;
  fireEvent.click(reload);
  await screen.findByText("Could not reload instructions. Your edits are still here. Try reloading again.");
  assert.equal(textbox().value, "Still my draft.");
  failGet = false;
  conflict = false;
  preference = { ...preference, instructions: "Changed in another tab.", updatedAt: "new-token", baselineVersion: "1", enabled: false };
  fireEvent.click(screen.getByRole("button", { name: "Reload saved instructions" }));
  await waitFor(() => assert.equal(textbox().value, "Changed in another tab."));
  assert.equal(screen.queryByText("Book Instructions: On"), null);
  edit("Now deliberately revised.");
  await save();
  assert.equal(puts()[1].body.expectedUpdatedAt, "new-token");
  assert.equal(puts()[1].body.baselineVersion, "1");
});

test("background refetch does not replace drafts or advance their original save precondition", async () => {
  preference.updatedAt = "editor-token";
  mount(); await ready();
  edit("Work in progress.");
  preference = { ...preference, instructions: "Another tab.", updatedAt: "external-token", enabled: true };
  await act(async () => { await client.refetchQueries({ queryKey: ui.bookInstructionsKey(7) }); });
  assert.equal(textbox().value, "Work in progress.");
  assert.ok(await screen.findByText("Book Instructions: On"));
  await save();
  assert.equal(puts()[0].body.expectedUpdatedAt, "editor-token");
});

test("in-app links, programmatic push/replace, browser back and unload warn before draft loss", async () => {
  mount(h(React.Fragment, null, h(ui.BookInstructionSettings, { bookId: 7 }), h(ui.Link, { href: "/voice-ai" }, "Open voice")));
  await ready(); edit("Do not lose this.");
  confirmed = false;
  fireEvent.click(screen.getByText("Open voice"));
  assert.equal(window.location.pathname, "/ai-assistant");
  act(() => window.history.pushState(null, "", "/quick-quotes"));
  assert.equal(window.location.pathname, "/ai-assistant");
  act(() => window.history.replaceState(null, "", "/cv-builder"));
  assert.equal(window.location.pathname, "/ai-assistant");
  act(() => {
    nativeReplace.call(window.history, null, "", "/voice-ai");
    window.dispatchEvent(new window.PopStateEvent("popstate"));
  });
  assert.equal(window.location.pathname, "/ai-assistant");
  assert.equal(textbox().value, "Do not lose this.");
  const unload = new window.Event("beforeunload", { cancelable: true });
  window.dispatchEvent(unload);
  assert.equal(unload.defaultPrevented, true);
  assert.ok(confirmCalls.length >= 4);
  confirmed = true;
  act(() => window.history.pushState(null, "", "/voice-ai"));
  assert.equal(window.location.pathname, "/voice-ai");
});

test("project switch cancellation preserves draft; confirmation remounts clean editor for new project", async () => {
  mount(h(ui.BookProjectWorkspace, { children: (bookId, picker) => h("div", null, picker, h("p", null, `Project: ${bookId ?? "none"}`)) }));
  const picker = await screen.findByRole("combobox", { name: "Writing project" });
  await screen.findByRole("option", { name: "Copper Lighthouse" });
  fireEvent.change(picker, { target: { value: "7" } });
  await ready();
  edit("Only project seven.");
  confirmed = false;
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "8" } });
  assert.equal(screen.getByRole("combobox").value, "7");
  assert.equal(textbox().value, "Only project seven.");
  confirmed = true;
  preference = { ...initial(), bookId: 8, instructions: "Project eight rules." };
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "8" } });
  await waitFor(() => assert.equal(textbox().value, "Project eight rules."));
  assert.ok(screen.getByText("Project: 8"));
  assert.ok(confirmCalls.some((message) => message.includes("unsaved Book Instructions")));
  const unload = new window.Event("beforeunload", { cancelable: true });
  window.dispatchEvent(unload);
  assert.equal(unload.defaultPrevented, false);
});

test("discard removes navigation warning and restores last saved text", async () => {
  mount(); await ready();
  edit("Discard me.");
  fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
  assert.equal(textbox().value, initial().instructions);
  const count = confirmCalls.length;
  act(() => window.history.pushState(null, "", "/voice-ai"));
  assert.equal(confirmCalls.length, count);
});

test("load failures have retry; invalid blank-enabled instructions cannot save", async () => {
  failGet = true;
  mount();
  await screen.findByRole("alert");
  failGet = false;
  fireEvent.click(screen.getByRole("button", { name: "Retry loading" }));
  await ready();
  edit("   ");
  fireEvent.click(screen.getByRole("switch"));
  assert.equal(saveButton().disabled, true);
  assert.equal(puts().length, 0);
});

test("every audited excluded route displays the exact scope notice; included routes do not", () => {
  for (const route of [...ui.BOOK_INSTRUCTION_EXCLUDED_ROUTES, "/quote-books/7"]) {
    window.history.replaceState(null, "", route);
    const view = mount(h(ui.BookInstructionScopeNotice));
    assert.ok(screen.getByText("Book Instructions don’t apply here"), route);
    view.unmount();
  }
  for (const route of ["/ai-assistant", "/ai-book-generation", "/ai-personalities", "/book-editor/7",
    "/home", "/settings", "/books", "/analytics", "/quote-books"]) {
    window.history.replaceState(null, "", route);
    const view = mount(h(ui.BookInstructionScopeNotice));
    assert.equal(screen.queryByText("Book Instructions don’t apply here"), null, route);
    view.unmount();
  }
});

test("embedded excluded utilities show a local note without labelling the whole page", async () => {
  mount(h(ui.BookInstructionsExcludedNotice));
  assert.ok(screen.getByText("Book Instructions don’t apply here"));
  for (const file of ["components/working-ai-tags.tsx", "components/ai-tag-suggestions.tsx",
    "components/VoiceReaderControls.tsx", "pages/home.tsx"]) {
    const source = await readFile(path.join(root, "client/src", file), "utf8");
    assert.match(source, /<BookInstructionsExcludedNotice \/>/, file);
  }
});

test("covered project tools retain the shared saved-status editor, and App mounts the excluded notice", async () => {
  for (const file of [
    "components/ai-chat.tsx", "components/book-generator.tsx", "components/document-analysis.tsx",
    "components/writing-assistance.tsx", "components/content-generation.tsx",
    "pages/ai-writing-assistant.tsx", "pages/ai-personalities.tsx",
  ]) {
    const source = await readFile(path.join(root, "client/src", file), "utf8");
    assert.match(source, /<BookProjectWorkspace>/, file);
  }
  const editor = await readFile(path.join(root, "client/src/pages/book-editor.tsx"), "utf8");
  assert.match(editor, /<BookInstructionSettings bookId=/);
  const workspace = await readFile(path.join(root, "client/src/components/book-project-workspace.tsx"), "utf8");
  assert.match(workspace, /<BookInstructionSettings/);
  const app = await readFile(path.join(root, "client/src/App.tsx"), "utf8");
  assert.match(app, /<BookInstructionScopeNotice \/>/);
});
