import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Quick Quote subtitle pairs full-opacity text with an opaque theme background", async () => {
  const home = await readFile(new URL("../pages/home.tsx", import.meta.url), "utf8");
  const subtitle = home.match(
    /<p className="([^"]+)">Add an inspiring quote to the shared Family Book<\/p>/,
  );

  assert.ok(subtitle, "Quick Quote subtitle must remain present");
  assert.deepEqual(
    subtitle[1].trim().split(/\s+/).sort(),
    ["dark:text-slate-100", "text-slate-900", "text-sm"],
    "Keep the subtitle theme-aware at full opacity, preserving its existing size",
  );
  const banner = home.slice(home.indexOf("{/* ── Quick Quote"), home.indexOf("Add an inspiring quote"));
  assert.match(banner, /bg-amber-50 dark:bg-slate-900/);
  assert.match(banner, /text-slate-900 dark:text-slate-100">Quick Quote/);
  assert.doesNotMatch(banner, /bg-gradient|from-amber.*\/|to-orange.*\//);
});
