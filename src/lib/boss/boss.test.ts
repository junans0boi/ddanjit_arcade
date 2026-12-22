import assert from "node:assert/strict";
import { test } from "vitest";
import { cornerAt, countTap, isBossEscape, isTap, type Corner, type KeyInput, type TapRun } from "./boss.ts";

const ESC: KeyInput = {
  key: "Escape",
  keyCode: 27,
  isComposing: false,
  repeat: false,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  shiftKey: false,
  timeStamp: 1000,
};

test("Esc 한 번은 전환한다", () => {
  assert.equal(isBossEscape(ESC, null), true);
  assert.equal(isBossEscape(ESC, 500), true);
});

test("한글 조합 중이거나 조합 직후의 Esc는 무시한다", () => {
  assert.equal(isBossEscape({ ...ESC, isComposing: true }, null), false);
  assert.equal(isBossEscape({ ...ESC, keyCode: 229 }, null), false);
  assert.equal(isBossEscape(ESC, 950), false);
});

test("누르고 있기, 조합키, 다른 키는 무시한다", () => {
  assert.equal(isBossEscape({ ...ESC, repeat: true }, null), false);
  assert.equal(isBossEscape({ ...ESC, shiftKey: true }, null), false);
  assert.equal(isBossEscape({ ...ESC, metaKey: true }, null), false);
  assert.equal(isBossEscape({ ...ESC, key: "Enter" }, null), false);
});

test("네 모서리만 모서리다", () => {
  assert.equal(cornerAt(10, 10, 375, 812), "top-left");
  assert.equal(cornerAt(370, 10, 375, 812), "top-right");
  assert.equal(cornerAt(10, 800, 375, 812), "bottom-left");
  assert.equal(cornerAt(370, 800, 375, 812), "bottom-right");
  assert.equal(cornerAt(187, 10, 375, 812), null);
  assert.equal(cornerAt(10, 400, 375, 812), null);
});

test("길게 누르기와 밀기는 탭이 아니다", () => {
  const down = { x: 10, y: 10, time: 0 };
  assert.equal(isTap(down, { x: 14, y: 12, time: 120 }), true);
  assert.equal(isTap(down, { x: 10, y: 10, time: 900 }), false);
  assert.equal(isTap(down, { x: 10, y: 60, time: 120 }), false);
});

/** 탭을 차례로 넣고 마지막에 전환됐는지 */
function tapAll(taps: [Corner | null, number][]): boolean[] {
  let run: TapRun | null = null;
  return taps.map(([corner, time]) => {
    const result = countTap(run, corner, time);
    run = result.run;
    return result.triggered;
  });
}

test("같은 모서리를 빠르게 세 번 두드리면 전환하고 다시 처음부터 센다", () => {
  const taps: [Corner, number][] = [0, 200, 400, 600, 800, 1000].map((time) => ["top-right", time]);
  assert.deepEqual(tapAll(taps), [false, false, true, false, false, true]);
});

test("느린 탭, 다른 모서리, 중간에 낀 다른 탭은 이어지지 않는다", () => {
  assert.deepEqual(tapAll([["top-left", 0], ["top-left", 200], ["top-left", 900]]), [false, false, false]);
  assert.deepEqual(tapAll([["top-left", 0], ["top-right", 100], ["top-left", 200]]), [false, false, false]);
  assert.deepEqual(
    tapAll([["top-left", 0], ["top-left", 100], [null, 200], ["top-left", 300]]),
    [false, false, false, false],
  );
});
