import assert from "node:assert/strict";
import { test } from "vitest";
import { elapsed, pause, resume, startWatch } from "./stopwatch.ts";

test("멈춘 동안을 빼고 잰다", () => {
  let watch = startWatch(1000);
  assert.equal(elapsed(watch, 3000), 2000);
  watch = pause(watch, 3000);
  assert.equal(elapsed(watch, 60_000), 2000);
  watch = resume(watch, 60_000);
  assert.equal(elapsed(watch, 61_000), 3000);
});

test("멈춤과 다시 시작이 겹쳐 와도 그대로다", () => {
  const paused = pause(startWatch(0), 1000);
  assert.deepEqual(pause(paused, 5000), paused);
  const running = resume(paused, 5000);
  assert.deepEqual(resume(running, 9000), running);
  assert.equal(elapsed(running, 9000), 5000);
});
