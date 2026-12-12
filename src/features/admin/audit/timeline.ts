const TZ = "Asia/Kolkata";
const DAY = 86_400_000;

/** "Chrome on Windows" from a user agent; enough to tell your own devices apart. */
export function deviceName(ua: string | null) {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const os = /iPhone|iPad/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} on ${os}` : browser;
}

const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const long = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});
const hm = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

/** The owner's calendar day (Ahmedabad), for grouping. */
export const dayKey = (d: Date) => ymd.format(d);

/** "Today", "Yesterday", or "Monday 7 December". */
export function dayLabel(d: Date, now = Date.now()) {
  const k = dayKey(d);
  if (k === dayKey(new Date(now))) return "Today";
  if (k === dayKey(new Date(now - DAY))) return "Yesterday";
  return long.format(d);
}

export const timeOf = (d: Date) => hm.format(d);

/** Whole days before a trashed item is removed for good; never below 0. */
export const daysLeft = (deletedAt: Date, keepDays: number, now = Date.now()) =>
  Math.max(0, keepDays - Math.floor((now - deletedAt.getTime()) / DAY));

/** Activity filters. Sign-ins are auth entries that worked; Failed are wrong passwords and codes. */
export const ACTIVITY_VIEWS = ["all", "changes", "signins", "failed"] as const;
export type ActivityView = (typeof ACTIVITY_VIEWS)[number];
export const VIEW_LABEL: Record<ActivityView, string> = {
  all: "All",
  changes: "Changes",
  signins: "Sign-ins",
  failed: "Failed",
};
export const viewOf = (action: string): Exclude<ActivityView, "all"> =>
  action.endsWith("_failed") ? "failed" : action.startsWith("auth.") ? "signins" : "changes";
