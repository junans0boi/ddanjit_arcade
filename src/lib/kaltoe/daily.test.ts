import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "vitest";
import { addDays, weekdayOf } from "../time.ts";
import { dateOf, FIRST_DATE, numberOf, pastDates, puzzleFor } from "./daily.ts";
import { isGood, LEVELS } from "./quality.ts";
import { SEEDS } from "./seeds.ts";

test("번호는 2026-12-26이 1호다", () => {
  assert.equal(numberOf("2026-12-26"), 1);
  assert.equal(numberOf("2027-01-06"), 12);
  assert.equal(dateOf(12), "2027-01-06");
});

test("1,000일 연속 판이 모두 풀리고, 요일 범위와 재미의 조건을 지키고, 겹치지 않는다", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 1000; i++) {
    const date = addDays(FIRST_DATE, i);
    const { puzzle, best } = puzzleFor(date);
    const level = LEVELS[weekdayOf(date)];
    assert.ok(best >= level.min && best <= level.max, `${date}: ${best}걸음`);
    assert.ok(isGood(puzzle, level), date);
    seen.add(JSON.stringify(puzzle));
  }
  assert.equal(seen.size, 1000);
}, 30_000);

test("어떤 날짜든 판이 나온다", () => {
  for (const date of ["1999-01-01", "2026-12-22", "2029-12-31", "2099-02-28"]) assert.ok(puzzleFor(date).best > 0);
  assert.ok(SEEDS.every(({ seeds }) => new Set(seeds).size === seeds.length));
});

test("첫 40일 판은 바뀌지 않는다", () => {
  // 이 값이 달라졌다면 이미 공유된 도전 링크의 판이 바뀐 것이다. 값을 고치지 말고 판을 되돌린다.
  const puzzles = Array.from({ length: 40 }, (_, i) => puzzleFor(addDays(FIRST_DATE, i)).puzzle);
  assert.equal(createHash("sha256").update(JSON.stringify(puzzles)).digest("hex").slice(0, 16), "c4b5ea6733a056d2");
});

test("지난 판은 어제부터 7일이고 1호보다 앞은 없다", () => {
  assert.deepEqual(pastDates("2026-12-28"), ["2026-12-27", "2026-12-26"]);
  assert.deepEqual(pastDates("2026-12-22"), []);
  assert.equal(pastDates("2027-02-01").length, 7);
});
