import assert from "node:assert/strict";
import { test } from "vitest";
import { GRADE_CODES, GRADE_LABEL, gradeCodeOf, parseTally, percentOf, tallyLine, totalOf } from "./tally.ts";

const open = { enough: true, sharp: 6, ontime: 9, wary: 6, late: 3 } as const;

test("등급 코드는 넷이고 최단과의 차이로 정한다", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 5, 6, 40].map((extra) => gradeCodeOf(12 + extra, 12)),
    ["sharp", "ontime", "ontime", "wary", "wary", "late", "late"],
  );
  assert.deepEqual(GRADE_CODES.map((code) => GRADE_LABEL[code]), ["칼퇴", "정시 퇴근", "눈치 퇴근", "야근 확정"]);
});

test("서버 응답 읽기: 모자라거나 이상한 값은 버린다", () => {
  assert.deepEqual(parseTally({ enough: false, sharp: 3 }), { enough: false });
  assert.deepEqual(parseTally({ ...open, extra: 1 }), open);
  for (const data of [
    null,
    "x",
    {},
    { enough: true },
    { ...open, late: -1 },
    { ...open, wary: 1.5 },
    { ...open, sharp: "6" },
    { enough: true, sharp: 3, ontime: 3, wary: 2, late: 1 }, // 9명
  ]) {
    assert.equal(parseTally(data), null, JSON.stringify(data));
  }
});

test("한 줄과 비율은 받은 숫자 그대로 계산한다", () => {
  assert.equal(totalOf(open), 24);
  assert.equal(percentOf(open, "sharp"), 25);
  assert.equal(percentOf(open, "late"), 13);
  assert.equal(tallyLine(open, true), "오늘 나간 24명 중 칼퇴 25%");
  assert.equal(tallyLine({ ...open, sharp: 0, late: 1209 }, false), "이날 나간 1,224명 중 칼퇴 0%");
});
