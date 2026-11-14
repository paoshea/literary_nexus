export function bookClubsTabFromSearch(search: string): string {
  const tab = new URLSearchParams(search).get("tab");
  // Accept the old management link too, without creating a nonexistent tab.
  if (tab === "management") return "my-clubs";
  return tab && ["browse", "my-clubs", "discussions", "events"].includes(tab) ? tab : "browse";
}
