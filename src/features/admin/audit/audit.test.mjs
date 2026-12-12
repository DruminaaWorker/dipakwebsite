import assert from "node:assert/strict";
import { test } from "node:test";
import { dayLabel, daysLeft, deviceName, timeOf, viewOf } from "./timeline.ts";

test("device names from user agents", () => {
  const win =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
  assert.equal(deviceName(win), "Chrome on Windows");
  assert.equal(deviceName(`${win} Edg/131.0`), "Edge on Windows");
  assert.equal(
    deviceName(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    ),
    "Safari on iOS",
  );
  assert.equal(deviceName(null), "Unknown device");
});

test("days are the owner's (Ahmedabad) calendar days", () => {
  const now = Date.UTC(2026, 11, 12, 6, 0); // 11:30 in Ahmedabad
  assert.equal(dayLabel(new Date(Date.UTC(2026, 11, 11, 19, 0)), now), "Today"); // 00:30 on the 12th there
  assert.equal(dayLabel(new Date(Date.UTC(2026, 11, 11, 17, 0)), now), "Yesterday");
  assert.equal(dayLabel(new Date(Date.UTC(2026, 11, 7, 6, 0)), now), "Monday 7 December");
  assert.equal(timeOf(new Date(Date.UTC(2026, 11, 12, 6, 0))), "11:30");
});

test("trash days left count down and stop at 0", () => {
  const now = Date.UTC(2026, 11, 12);
  assert.equal(daysLeft(new Date(now - 3_600_000), 30, now), 30);
  assert.equal(daysLeft(new Date(now - 25 * 86_400_000), 30, now), 5);
  assert.equal(daysLeft(new Date(now - 40 * 86_400_000), 30, now), 0);
});

test("activity filter buckets", () => {
  assert.equal(viewOf("auth.code_failed"), "failed");
  assert.equal(viewOf("auth.login"), "signins");
  assert.equal(viewOf("project.update"), "changes");
});
