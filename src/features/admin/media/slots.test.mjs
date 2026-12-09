import assert from "node:assert/strict";
import { test } from "node:test";
import { SLOT, chapterSlot, gallerySlot, parseProjectSlot, projectSlot, slotLabel } from "./slots.ts";

const id = "0b6f6c1e-8f1a-4c39-9a51-3c6d2b7e1f00";

test("slot names match the stored pattern", () => {
  for (const s of [projectSlot(id, "hero"), "portrait", gallerySlot(0), chapterSlot(9)])
    assert.match(s, SLOT);
  assert.equal(gallerySlot(0), "gallery:01");
  assert.equal(chapterSlot(9), "chapter:10");
  assert.doesNotMatch("project:not-a-uuid:hero", SLOT);
  assert.doesNotMatch(`project:${id}:shot-3`, SLOT);
});

test("project slots parse back, labels read well", () => {
  assert.deepEqual(parseProjectSlot(projectSlot(id, "shot-2")), { projectId: id, name: "shot-2" });
  assert.equal(parseProjectSlot("portrait"), null);
  const names = new Map([[id, "Loan CRM"]]);
  assert.equal(slotLabel(projectSlot(id, "hero"), names), "Loan CRM · hero");
  assert.equal(slotLabel(gallerySlot(2), names), "Gallery 03");
  assert.equal(slotLabel("portrait", names), "Portrait");
});
