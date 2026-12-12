import assert from "node:assert/strict";
import { test } from "node:test";
import { lockState } from "./lockout.ts";

const fails = (n, ago, mine) => Array.from({ length: n }, () => ({ ago, mine }));

test("five failures from one IP in 15 minutes lock it", () => {
  assert.deepEqual(lockState([]), { triesLeft: 5, wait: 0 });
  assert.deepEqual(lockState(fails(4, 60, true)), { triesLeft: 1, wait: 0 });
  assert.deepEqual(lockState(fails(5, 60, true)), { triesLeft: 0, wait: 840 });
  assert.deepEqual(lockState(fails(5, 900, true)), { triesLeft: 5, wait: 0 }, "window has passed");
});

test("the lock opens when the fifth-newest failure expires", () => {
  const f = [10, 20, 30, 40, 800, 850].map((ago) => ({ ago, mine: true }));
  assert.equal(lockState(f).wait, 100);
});

test("twenty failures from anywhere in an hour lock everyone", () => {
  assert.deepEqual(lockState(fails(19, 1800, false)), { triesLeft: 1, wait: 0 });
  assert.deepEqual(lockState(fails(20, 1800, false)), { triesLeft: 0, wait: 1800 });
  assert.deepEqual(lockState(fails(20, 3600, false)), { triesLeft: 5, wait: 0 });
});
