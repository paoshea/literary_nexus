import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Quick Quote subtitle uses full-contrast theme text without muted gray overrides", async () => {
  const home = await readFile(new URL("../pages/home.tsx", import.meta.url), "utf8");
  const subtitle = home.match(
    /<p className="([^"]+)">Add an inspiring quote to the shared Family Book<\/p>/,
  );

  assert.ok(subtitle, "Quick Quote subtitle must remain present");
  assert.deepEqual(
    subtitle[1].trim().split(/\s+/).sort(),
    ["text-foreground", "text-sm"],
    "Keep the subtitle theme-aware at full opacity, preserving its existing size",
  );
});
