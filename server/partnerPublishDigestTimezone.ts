// Timezone helpers for the partner re-publish digest worker.
// Kept in their own module so they can be imported by tests without
// pulling in the worker's database dependencies.

const zoneValidCache = new Map<string, boolean>();

export function isValidTimezone(tz: string): boolean {
  const cached = zoneValidCache.get(tz);
  if (cached !== undefined) return cached;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    zoneValidCache.set(tz, true);
    return true;
  } catch {
    zoneValidCache.set(tz, false);
    return false;
  }
}

// Format a Date in a specific IANA zone using a locale that gives us a stable
// 24h "HH:MM" plus a sortable Y-M-D day key.
export function partsInZone(d: Date, tz: string): { hhmm: string; day: string } {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  let hour = get("hour");
  // Some ICU builds emit "24" for midnight; normalise to "00".
  if (hour === "24") hour = "00";
  return {
    hhmm: `${hour}:${get("minute")}`,
    day: `${get("year")}-${get("month")}-${get("day")}`,
  };
}
