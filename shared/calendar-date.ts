/** A deadline is a calendar date, never an instant in the viewer's timezone. */
export function calendarDate(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  const text = value instanceof Date ? value.toISOString() : String(value);
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T| )/.exec(text);
  if (!match) throw new Error("Invalid calendar date");
  const [, y, m, d] = match;
  const check = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  if (check.toISOString().slice(0, 10) !== `${y}-${m}-${d}`) throw new Error("Invalid calendar date");
  return `${y}-${m}-${d}`;
}

export function localCalendarDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function formatCalendarDate(value: string, locale?: string): string {
  const [year, month, day] = calendarDate(value)!.split("-").map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString(locale);
}

export function calendarDaysUntil(value: string, now = new Date()): number {
  const date = calendarDate(value)!;
  // UTC is used only for arithmetic on calendar components, not display.
  return Math.round((Date.parse(date) - Date.parse(localCalendarDate(now))) / 86400000);
}
