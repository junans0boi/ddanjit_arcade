import assert from "node:assert/strict";
import { test } from "vitest";
import { shareText } from "./result.ts";
import { numbered, parseRoster } from "./roster.ts";

test("공유 글은 뽑힌 사람을 먼저 쓰고 네 줄을 넘지 않는다", () => {
  assert.equal(
    shareText(["민수", "지현", "도윤"], [2, 0, 1], "last"),
    "[딴짓오락실] 퇴근 레이스 3명\n꼴찌, 오늘 당번은 지현\n1등 도윤 · 2등 민수 · 3등 지현",
  );
  assert.match(shareText(["민수", "지현"], [1, 0], "first"), /\n오늘의 1등은 지현\n/);
});

test("30명이어도 공유 글은 세 줄이고, 앞의 셋과 꼴찌만 적는다", () => {
  const { names } = parseRoster(numbered(30));
  const order = names.map((_, i) => 29 - i);
  for (const mode of ["last", "first"] as const) {
    const text = shareText(names, order, mode);
    assert.equal(text.split("\n").length, 3);
    assert.ok(text.length < 90, text);
    assert.match(text, /^\[딴짓오락실\] 퇴근 레이스 30명\n/);
    assert.match(text, /\n1등 30번 · 2등 29번 · 3등 28번 … 30등 1번$/);
  }
  assert.match(shareText(names, order, "last"), /\n꼴찌, 오늘 당번은 1번\n/);
  assert.match(shareText(names, order, "first"), /\n오늘의 1등은 30번\n/);
});

test("8명까지는 순위를 모두 적고 9명부터 줄인다", () => {
  const eight = shareText(parseRoster(numbered(8)).names, [0, 1, 2, 3, 4, 5, 6, 7], "last");
  assert.equal(eight.split("\n")[2].split(" · ").length, 8);
  const nine = shareText(parseRoster(numbered(9)).names, [0, 1, 2, 3, 4, 5, 6, 7, 8], "last");
  assert.equal(nine.split("\n")[2], "1등 1번 · 2등 2번 · 3등 3번 … 9등 9번");
});
