import assert from "node:assert/strict";
import { test } from "node:test";
import { timeAgo } from "./time.ts";

test("timeAgo switches units at each boundary, then shows the date", () => {
  const now = Date.UTC(2026, 11, 11, 12);
  const ago = (ms) => timeAgo(new Date(now - ms), now);
  assert.equal(ago(59_999), "just now");
  assert.equal(ago(60_000), "1m ago");
  assert.equal(ago(3_600_000), "1h ago");
  assert.equal(ago(86_400_000), "1d ago");
  assert.equal(ago(7 * 86_400_000), "4 Dec 2026");
  assert.equal(ago(-5_000), "just now", "a clock slightly ahead");
});
