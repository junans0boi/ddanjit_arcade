import assert from "node:assert/strict";
import { test } from "vitest";
import {
  CONTENT_BOTTOM,
  CONTENT_TOP,
  layoutCard,
  MAX_TEXT_WIDTH,
  type Measure,
  wrapText,
} from "./layout.ts";

/** 모든 글자의 너비를 글자 크기와 같게 보는 가짜 측정 */
const measure: Measure = (text, size) => [...text].length * size;

const assertInside = (ops: ReturnType<typeof layoutCard>) => {
  for (const op of ops) {
    assert.ok(op.y - op.size / 2 >= CONTENT_TOP && op.y + op.size / 2 <= CONTENT_BOTTOM, `세로 ${op.text}`);
    assert.ok(measure(op.text, op.size, op.weight) <= MAX_TEXT_WIDTH, `가로 ${op.text}`);
  }
};

test("띄어쓰기에서 줄을 바꾸고 긴 낱말만 자른다", () => {
  const width = (text: string) => [...text].length;
  assert.deepEqual(wrapText("오늘도 칼퇴 성공", 6, width), ["오늘도 칼퇴", "성공"]);
  assert.deepEqual(wrapText("가나다라마바사 아", 3, width), ["가나다", "라마바", "사 아"]);
  assert.deepEqual(wrapText("가\n나", 9, width), ["가", "나"]);
  assert.deepEqual(wrapText("👨‍👩‍👧👨‍👩‍👧", 5, width), ["👨‍👩‍👧", "👨‍👩‍👧"], "이모지를 쪼개지 않는다");
});

test("긴 문구도 본문 영역을 벗어나지 않는다", () => {
  const long = "아주 긴 한글 설명이 계속 이어집니다 ".repeat(40);
  const ops = layoutCard(
    { eyebrow: "당신의 유형", emoji: "🔥", title: long, score: "99점", description: long, punchline: long },
    measure,
  );
  assertInside(ops);
  assert.ok(ops.some((op) => op.text.endsWith("…")));
});

test("잘못된 색은 기본색", () => {
  const [op] = layoutCard({ eyebrow: "a", title: "b", color: "red" }, measure);
  assert.equal(op.color, "#91A7FF");
});
