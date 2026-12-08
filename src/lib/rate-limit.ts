const hits = new Map<string, number[]>();

/**
 * Sliding-window limiter: true if `key` is still under `max` calls in `windowMs`.
 * shortcut: in-memory, so each serverless instance counts separately and resets on cold start;
 * upgrade to a shared store (Postgres or Redis) if the form gets real abuse.
 */
export function allow(key: string, max = 5, windowMs = 10 * 60_000, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, ts] of hits) if (ts.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return true;
}
