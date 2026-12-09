import assert from "node:assert/strict";
import { test } from "node:test";
import { nextCopySlug, projectFromForm, slugify } from "./form.ts";

test("form: lines split and trim, pairs keep order and drop empty rows, optionals become undefined", () => {
  const f = new FormData();
  f.set("name", "  Loan CRM ");
  f.set("stack", "Node.js\r\n\n  React  \n");
  f.set("kind", "   ");
  for (const [l, t] of [
    ["Client", "React"],
    ["", ""],
    ["API", ""],
  ]) {
    f.append("arch.label", l);
    f.append("arch.text", t);
  }
  f.set("featured", "on");
  const v = projectFromForm(f);
  assert.equal(v.name, "Loan CRM");
  assert.deepEqual(v.stack, ["Node.js", "React"]);
  assert.equal(v.kind, undefined);
  assert.deepEqual(v.arch, [
    ["Client", "React"],
    ["API", ""],
  ]);
  assert.deepEqual(v.features, []);
  assert.equal(v.featured, true);
});

test("duplicate slug picks the first free -copy suffix", () => {
  assert.equal(nextCopySlug("crm", new Set()), "crm-copy");
  assert.equal(nextCopySlug("crm", new Set(["crm-copy", "crm-copy-2"])), "crm-copy-3");
});

test("slugify keeps only a-z, 0-9 and single dashes", () => {
  assert.equal(slugify("  Hair Ahmedabad — Salon App! "), "hair-ahmedabad-salon-app");
  assert.equal(slugify("Café 2.0"), "cafe-2-0");
});
