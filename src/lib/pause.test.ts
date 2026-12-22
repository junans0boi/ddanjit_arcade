import assert from "node:assert/strict";
import { test, vi } from "vitest";
import { isPaused, setBossOpen, subscribePause } from "./pause.ts";

test("보스 화면과 숨은 탭 중 하나라도 있으면 멈추고, 바뀔 때만 알린다", () => {
  const target = new EventTarget() as EventTarget & { hidden: boolean };
  target.hidden = false;
  vi.stubGlobal("document", target);
  const hide = (hidden: boolean) => {
    target.hidden = hidden;
    target.dispatchEvent(new Event("visibilitychange"));
  };
  const seen: boolean[] = [];
  const stop = subscribePause((paused) => seen.push(paused));

  setBossOpen(true);
  hide(true);
  setBossOpen(false);
  assert.equal(isPaused(), true, "탭이 아직 숨어 있다");
  hide(false);
  assert.equal(isPaused(), false);
  setBossOpen(false);
  assert.deepEqual(seen, [true, false]);

  stop();
  setBossOpen(true);
  setBossOpen(false);
  assert.equal(seen.length, 2);
  vi.unstubAllGlobals();
});
