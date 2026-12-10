import assert from "node:assert/strict";
import { test } from "node:test";

// Lazy client: nothing connects to this URL unless a query runs.
process.env.DATABASE_URL = "postgres://user:pass@127.0.0.1:1/none";
const { readOr, MissingRow } = await import("./client.ts");

test("readOr serves the DB value when the read succeeds", async () => {
  assert.deepEqual(await readOr("t", ["fallback"], async () => ["db"]), ["db"]);
});

test("readOr serves the fallback on a missing row or any read error", async (t) => {
  t.mock.method(console, "error", () => {});
  assert.equal(await readOr("t", "fallback", () => Promise.reject(new MissingRow())), "fallback");
  assert.equal(await readOr("t", "fallback", () => Promise.reject(new Error("boom"))), "fallback");
});

test("readOr skips the DB for a while after a network error", async (t) => {
  t.mock.method(console, "error", () => {});
  const down = Object.assign(new Error("down"), { code: "ENOTFOUND" });
  assert.equal(await readOr("t", "fallback", () => Promise.reject(down)), "fallback");
  let called = false;
  assert.equal(await readOr("t", "fallback", async () => ((called = true), "db")), "fallback");
  assert.equal(called, false);
});
