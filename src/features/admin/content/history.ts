/** The first text in a saved value, cut short: a hint of what an earlier version said. */
export function firstText(value: unknown, max = 90): string {
  const walk = (v: unknown): string => {
    if (typeof v === "string") return v.trim();
    const parts = Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [];
    for (const p of parts) {
      const t = walk(p);
      if (t) return t;
    }
    return "";
  };
  const t = walk(value).replace(/\s+/g, " ");
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}
