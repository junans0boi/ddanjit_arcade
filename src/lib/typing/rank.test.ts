import assert from "node:assert/strict";
import { test } from "vitest";
import { challengeFrom, nextHint, RANKS, rankOf } from "./rank.ts";

const name = (cpm: number, accuracy = 100) => rankOf({ cpm, accuracy }).title;

test("직급은 7단계 이상이고 타수와 정확도 기준이 함께 오른다", () => {
  assert.ok(RANKS.length >= 7);
  assert.equal(RANKS[0].cpm, 0);
  assert.match(RANKS[0].title, /인턴/);
  assert.equal(RANKS.at(-1)!.title, "전설의 총무");
  for (let i = 1; i < RANKS.length; i += 1) {
    assert.ok(RANKS[i].cpm > RANKS[i - 1].cpm);
    assert.ok(RANKS[i].accuracy >= RANKS[i - 1].accuracy);
  }
});

test("경계에서 직급이 바뀐다", () => {
  for (const [i, rank] of RANKS.entries()) {
    assert.equal(name(rank.cpm), rank.title);
    if (i > 0) assert.equal(name(rank.cpm - 1), RANKS[i - 1].title);
  }
});

test("빨라도 정확도가 모자라면 그 정확도로 갈 수 있는 직급까지만 준다", () => {
  assert.equal(name(1000, 80), RANKS.findLast((rank) => rank.accuracy <= 80)!.title);
  assert.notEqual(name(1000, 96), "전설의 총무");
});

test("다음 직급까지 무엇이 모자란지 알려 준다", () => {
  const [, second, third] = RANKS;
  assert.equal(nextHint({ cpm: second.cpm, accuracy: 100 }), `${third.title}까지 ${third.cpm - second.cpm}타`);
  assert.match(nextHint({ cpm: 1000, accuracy: 90 })!, /정확도/);
  assert.equal(nextHint({ cpm: 1000, accuracy: 100 }), null);
});

test("도전 주소의 값을 검사한다", () => {
  assert.equal(challengeFrom("?s=352"), 352);
  for (const search of ["", "?s=", "?s=0", "?s=-3", "?s=abc", "?s=99999", "?s=3.5"]) {
    assert.equal(challengeFrom(search), null, search);
  }
});
