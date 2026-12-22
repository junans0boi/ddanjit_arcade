import assert from "node:assert/strict";
import { test } from "vitest";
import { EMPTY, finish, monthCount, monthGrid, parseAttendance } from "./attendance.ts";

const TODAY = "2026-12-22";

test("칼퇴나 눈치 하나로 도장을 찍고, 같은 날 두 번 찍지 않는다", () => {
  const first = finish(EMPTY, "nunchi", TODAY);
  assert.equal(first.result.stampedNow, true);
  assert.deepEqual(first.state.dates, [TODAY]);
  const second = finish(first.state, "kaltoe", TODAY);
  assert.equal(second.result.stampedNow, false);
  assert.deepEqual(second.state.dates, [TODAY]);
});

test("다른 게임과 지난 판은 도장을 주지 않는다", () => {
  assert.deepEqual(finish(EMPTY, "typing", TODAY).state.dates, []);
  const past = finish(EMPTY, "kaltoe", TODAY, { stamp: false });
  assert.equal(past.result.stampedNow, false);
  assert.deepEqual(past.state.dates, []);
});

test("오늘의 게임마다 끝낸 날을 따로 남긴다", () => {
  const { state } = finish(EMPTY, "nunchi", TODAY);
  assert.deepEqual(state.last, { nunchi: TODAY });
  assert.deepEqual(finish(state, "kaltoe", TODAY, { stamp: false }).state.last, { nunchi: TODAY });
  assert.deepEqual(finish(state, "kaltoe", TODAY).state.last, { nunchi: TODAY, kaltoe: TODAY });
});

test("최고 기록은 나아질 때만 바뀐다", () => {
  let { state, result } = finish(EMPTY, "typing", TODAY, { best: 300 });
  assert.deepEqual([result.best, result.isNewBest], [300, true]);
  ({ state, result } = finish(state, "typing", TODAY, { best: 300 }));
  assert.deepEqual([result.best, result.isNewBest], [300, false]);
  ({ state, result } = finish(state, "typing", TODAY, { best: 320 }));
  assert.deepEqual([result.best, result.isNewBest], [320, true]);
  ({ state, result } = finish(state, "typing", TODAY));
  assert.deepEqual([result.best, result.isNewBest], [320, false], "기록 없이 끝내도 지금까지의 최고를 준다");
});

test("낮을수록 좋은 기록", () => {
  let { state, result } = finish(EMPTY, "kaltoe", TODAY, { best: 14, lowerIsBetter: true });
  ({ state, result } = finish(state, "kaltoe", TODAY, { best: 16, lowerIsBetter: true }));
  assert.deepEqual([result.best, result.isNewBest], [14, false]);
  ({ state, result } = finish(state, "kaltoe", TODAY, { best: 0, lowerIsBetter: true }));
  assert.deepEqual([result.best, result.isNewBest], [0, true]);
  ({ result } = finish(state, "kaltoe", TODAY, { best: Number.NaN, lowerIsBetter: true }));
  assert.equal(result.best, 0);
});

test("깨진 저장값을 거른다", () => {
  for (const data of [null, 3, "글", []]) assert.equal(parseAttendance(data), null);
  assert.deepEqual(parseAttendance({}), EMPTY);
  assert.deepEqual(
    parseAttendance({ dates: ["2026-12-02", "x", 3, "2026-12-01", "2026-12-02"], best: { typing: 3, x: "y", ladder: 4 }, last: { kaltoe: TODAY, nunchi: 3, x: TODAY } }),
    { dates: ["2026-12-01", "2026-12-02"], best: { typing: 3 }, last: { kaltoe: TODAY } },
  );
});

test("이번 달 날 수는 달이 바뀌면 다시 센다", () => {
  const dates = ["2026-11-30", "2026-12-01", "2026-12-22"];
  assert.equal(monthCount(dates, TODAY), 2);
  assert.equal(monthCount(dates, "2027-01-01"), 0);
});

test("이번 달을 월요일부터 7열로 놓는다", () => {
  const december = monthGrid(TODAY); // 12/1은 화요일
  assert.equal(december.length, 5);
  assert.ok(december.every((week) => week.length === 7));
  assert.deepEqual(december[0].slice(0, 2), [null, "2026-12-01"]);
  assert.deepEqual(december[4].slice(3), ["2026-12-31", null, null, null]);
  assert.equal(monthGrid("2027-02-10").length, 4); // 월요일에 시작하는 28일
  assert.equal(monthGrid("2027-05-10").length, 6);
});
