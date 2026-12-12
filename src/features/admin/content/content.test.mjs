import assert from "node:assert/strict";
import { test } from "node:test";
import { firstText } from "./history.ts";
import { whatsappLink } from "../../../lib/utils.ts";
import { SiteSchema, firstIssue, isPdf } from "./schema.ts";

test("a version is described by its first text", () => {
  assert.equal(firstText({ text: "  Hello\n world ", keys: ["x"] }), "Hello world");
  assert.equal(firstText([{ title: "", desc: "" }, { title: "Second" }]), "Second");
  assert.equal(firstText([true, 3]), "");
  assert.equal(firstText("abcdefghij", 6), "abcde…");
});

test("validation errors name where the problem is", () => {
  assert.equal(
    firstIssue([{ path: [1, "points", 0], message: "Too small" }]),
    "#2 › points › #1: Too small",
  );
  assert.equal(
    firstIssue([{ path: [], message: "Each section must appear once." }]),
    "Each section must appear once.",
  );
});

test("only real PDFs within 4 MB pass", () => {
  assert.equal(isPdf(Buffer.from("%PDF-1.7\n...")), true);
  assert.equal(isPdf(Buffer.from("<html>%PDF-")), false);
  assert.equal(isPdf(Buffer.alloc(0)), false);
  const big = Buffer.alloc(4 * 1024 * 1024 + 1);
  big.write("%PDF-");
  assert.equal(isPdf(big), false);
});

test("WhatsApp number: spaces dropped, country code required, old saves still read", () => {
  const base = { name: "A", email: "", linkedin: "", github: "" };
  const ok = SiteSchema.parse({ ...base, whatsapp: "+91 98765-43210" });
  assert.equal(ok.whatsapp, "+919876543210");
  assert.equal(whatsappLink(ok.whatsapp), "https://wa.me/919876543210");
  assert.equal(SiteSchema.safeParse({ ...base, whatsapp: "98765 43210" }).success, false);
  assert.equal(SiteSchema.parse(base).whatsapp, "");
});
