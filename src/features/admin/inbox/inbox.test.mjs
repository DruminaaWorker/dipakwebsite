import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FilterSchema,
  SettingsFormSchema,
  StoredSettingsSchema,
  daysAgo,
  headerSafe,
  likePattern,
  retentionLabel,
} from "./schema.ts";

test("header values can't carry line breaks", () => {
  assert.equal(headerSafe("a@b.co\r\nBcc: x@y.z"), "a@b.co Bcc: x@y.z");
  assert.equal(headerSafe(" Re: hi\n"), "Re: hi");
});

test("retention cutoff is N whole days back", () => {
  const now = Date.UTC(2026, 11, 9);
  assert.equal(daysAgo(30, now).toISOString(), "2026-11-09T00:00:00.000Z");
});

test("search escapes LIKE wildcards", () => {
  assert.equal(likePattern("50%_off\\"), "%50\\%\\_off\\\\%");
});

test("bad URL filters fall back instead of failing", () => {
  assert.deepEqual(
    FilterSchema.parse({ view: "bogus", m: "not-an-id", page: "-3", q: ["a", "b"] }),
    { q: "", view: "inbox", m: undefined, page: 1 },
  );
  const m = "0b6f6c1e-8f1a-4c39-9a51-3c6d2b7e1f00";
  assert.deepEqual(FilterSchema.parse({ view: "spam", m, page: "2", q: " acme " }), {
    q: "acme",
    view: "spam",
    m,
    page: 2,
  });
});

test("settings form: empty retention keeps forever, checkbox maps to boolean", () => {
  assert.deepEqual(SettingsFormSchema.parse({ retentionDays: "", alertEmail: null }), {
    retentionDays: null,
    alertEmail: false,
  });
  assert.deepEqual(SettingsFormSchema.parse({ retentionDays: "365", alertEmail: "on" }), {
    retentionDays: 365,
    alertEmail: true,
  });
  assert.equal(
    SettingsFormSchema.safeParse({ retentionDays: "90", alertEmail: null }).success,
    false,
  );
  assert.equal(
    StoredSettingsSchema.safeParse({ retentionDays: -1, alertEmail: true }).success,
    false,
  );
});

test("retention labels, including an old stored value", () => {
  assert.equal(retentionLabel(182), "6 months");
  assert.equal(retentionLabel(730), "2 years");
  assert.equal(retentionLabel(90), "90 days");
});
