/** Date/time helpers. Event content is stored as plain "YYYY-MM-DD" / "HH:MM" strings (no timezone). */

export function formatDate(d: string | undefined, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }): string {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return "";
  // Parse as UTC and format in UTC so the calendar day never shifts with the viewer's timezone.
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
}

export function formatTime(t: string | undefined): string {
  if (!t || !/^\d{2}:\d{2}$/.test(t)) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export const tba = (v: string | undefined, fallback = "To be announced") => (v && v.trim() ? v : fallback);

/** "9:30 AM – 12:30 PM" (or just the start time). */
export function timeRange(start?: string, end?: string): string {
  const a = formatTime(start);
  const b = formatTime(end);
  return a && b ? `${a} – ${b}` : a || b;
}

export function whenText(date?: string, time?: string, endTime?: string): string {
  const d = formatDate(date);
  const t = timeRange(time, endTime);
  if (!d && !t) return "To be announced";
  return [d, t].filter(Boolean).join(" · ");
}

/** Interpret a datetime-local string ("2027-03-01T09:00") as India Standard Time unless it carries a zone. */
export const EVENT_TZ_OFFSET = "+05:30";
export function parseEventInstant(v: string | undefined): number | null {
  if (!v) return null;
  const s = /([zZ]|[+-]\d{2}:\d{2})$/.test(v) ? v : `${v.length === 16 ? `${v}:00` : v}${EVENT_TZ_OFFSET}`;
  const ms = Date.parse(s);
  return Number.isNaN(ms) ? null : ms;
}

export const isPlaceholderUrl = (u: string | undefined) => !!u && /PLACEHOLDER/i.test(u);

export function splitLines(text: string | undefined): string[] {
  return (text ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}
