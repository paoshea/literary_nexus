import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { bookClubsTabFromSearch } from "../lib/book-clubs-navigation";

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("home AI tools link to registered routes, not obsolete slugs", () => {
  const home = read("pages/home.tsx");
  const routes = read("App.tsx");
  for (const href of ["/ai-assistant", "/nexus-one/customize-persona"]) {
    assert.ok(home.includes(`href: "${href}"`), href);
    assert.ok(routes.includes(`path="${href}"`), href);
  }
  assert.doesNotMatch(home, /href: "\/(?:ai-writing-assistant|nexus-one-customize-persona)"/);
});

test("Manage Clubs selects the existing My Clubs management view, including legacy URLs", () => {
  assert.equal(bookClubsTabFromSearch("?tab=my-clubs"), "my-clubs");
  assert.equal(bookClubsTabFromSearch("?tab=management"), "my-clubs");
  assert.equal(bookClubsTabFromSearch("?tab=events"), "events");
  assert.equal(bookClubsTabFromSearch("?tab=invalid"), "browse");
  assert.equal(bookClubsTabFromSearch(""), "browse");
  assert.match(read("components/book-clubs-quick-access.tsx"), /href="\/book-clubs\?tab=my-clubs"/);
  assert.match(read("pages/book-clubs-page.tsx"), /useEffect\(\(\) => setActiveTab\(bookClubsTabFromSearch\(search\)\), \[search\]\)/);
});

test("Bullet Journal writes use method, URL, body argument ordering", () => {
  const source = read("pages/bullet-journal.tsx");
  assert.doesNotMatch(source, /apiRequest\(['"`]\/api\//);
  for (const method of ["POST", "PATCH", "DELETE"]) {
    assert.match(source, new RegExp(`apiRequest\\('${method}', ['"\x60]/api/bullet-journal/`));
  }
});

test("Reading Stats renders a retry state before the metrics on request failure", () => {
  const source = read("pages/reading-stats.tsx");
  assert.match(source, /if \(statsError \|\| progressError \|\| achievementsError \|\| !statsData\)/);
  assert.match(source, /Reading stats unavailable/);
  assert.match(source, /void refetchStats\(\); void refetchProgress\(\); void refetchAchievements\(\)/);
  assert.ok(source.indexOf("Reading stats unavailable") < source.indexOf("{readingStats.hoursRead}"));
});
