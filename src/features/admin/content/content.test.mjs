import assert from "node:assert/strict";
import { test } from "node:test";
import { firstIssue, isPdf } from "./schema.ts";

test("validation errors name where the problem is", () => {
  assert.equal(firstIssue([{ path: [1, "points", 0], message: "Too small" }]), "#2 › points › #1: Too small");
  assert.equal(firstIssue([{ path: [], message: "Each section must appear once." }]), "Each section must appear once.");
});

test("only real PDFs within 4 MB pass", () => {
  assert.equal(isPdf(Buffer.from("%PDF-1.7\n...")), true);
  assert.equal(isPdf(Buffer.from("<html>%PDF-")), false);
  assert.equal(isPdf(Buffer.alloc(0)), false);
  const big = Buffer.alloc(4 * 1024 * 1024 + 1);
  big.write("%PDF-");
  assert.equal(isPdf(big), false);
});
