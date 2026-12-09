// Run: npm test (Node 22.18+ strips TypeScript types natively).
import assert from "node:assert/strict";
import { test } from "node:test";
import { ContactSchema } from "../content/schema.ts";
import { allow } from "./rate-limit.ts";

const valid = {
  name: "Asha",
  email: "asha@example.com",
  type: "Web app",
  budget: "",
  message: "I need a dashboard for my shop's orders.",
  website: "",
};

test("accepts a valid enquiry", () => {
  assert.equal(ContactSchema.safeParse(valid).success, true);
});

test("rejects missing name, bad email, short message, unknown budget, filled honeypot", () => {
  for (const bad of [
    { name: "  " },
    { email: "not-an-email" },
    { email: "a b@c.com" },
    { message: "too short" },
    { budget: "a million" },
    { website: "http://spam" },
  ]) {
    assert.equal(ContactSchema.safeParse({ ...valid, ...bad }).success, false, JSON.stringify(bad));
  }
});

test("rate limit: 5 per 10 minutes per IP, then blocks, then frees up", () => {
  const t = 1_000_000;
  for (let i = 0; i < 5; i++) assert.equal(allow("1.2.3.4", 5, 600_000, t + i), true);
  assert.equal(allow("1.2.3.4", 5, 600_000, t + 10), false);
  assert.equal(allow("5.6.7.8", 5, 600_000, t + 10), true, "other IPs unaffected");
  assert.equal(allow("1.2.3.4", 5, 600_000, t + 600_001), true, "window slides");
});
