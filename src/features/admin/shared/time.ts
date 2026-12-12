const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

/** "5m ago", "3d ago", then the plain date after a week. */
export function timeAgo(d: Date, now = Date.now()) {
  const ms = now - d.getTime();
  if (ms < MIN) return "just now";
  if (ms < HOUR) return `${Math.floor(ms / MIN)}m ago`;
  if (ms < DAY) return `${Math.floor(ms / HOUR)}h ago`;
  if (ms < 7 * DAY) return `${Math.floor(ms / DAY)}d ago`;
  return date.format(d);
}
