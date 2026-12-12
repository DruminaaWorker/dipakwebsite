export const IP_LIMIT = 5; // failures per IP in 15 minutes
export const IP_WINDOW = 15 * 60;
export const ALL_LIMIT = 20; // failures from anywhere in 1 hour
export const ALL_WINDOW = 60 * 60;

/** A failed sign-in: seconds ago, and whether it came from this visitor's IP. */
export type Failure = { ago: number; mine: boolean };

/** Tries left before sign-in locks, and how many seconds until it opens again (0 = not locked). */
export function lockState(failures: Failure[]) {
  const check = (ago: number[], limit: number, window: number) => {
    const recent = ago.filter((a) => a < window).sort((a, b) => a - b);
    return {
      left: Math.max(0, limit - recent.length),
      // Opens once the limit-th newest failure leaves the window.
      wait: recent.length >= limit ? window - recent[limit - 1] : 0,
    };
  };
  const mine = check(
    failures.filter((f) => f.mine).map((f) => f.ago),
    IP_LIMIT,
    IP_WINDOW,
  );
  const all = check(
    failures.map((f) => f.ago),
    ALL_LIMIT,
    ALL_WINDOW,
  );
  return { triesLeft: Math.min(mine.left, all.left), wait: Math.max(mine.wait, all.wait) };
}
