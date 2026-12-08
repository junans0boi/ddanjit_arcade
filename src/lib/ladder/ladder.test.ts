import assert from "node:assert/strict";
import { test } from "vitest";
import {
  buildLadder,
  FILLER,
  fillResults,
  MAX_PLAYERS,
  parseSetup,
  randomInt,
  type Rungs,
  shuffle,
  trace,
} from "./ladder.ts";

function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((rest) =>
    Array.from({ length: n }, (_, at) => [...rest.slice(0, at), n - 1, ...rest.slice(at)]),
  );
}

const arrivals = (rows: Rungs, n: number) => Array.from({ length: n }, (_, i) => trace(rows, i).at(-1)!);

function assertValid(rows: Rungs, ends: number[]) {
  for (const row of rows) {
    assert.equal(row.length, ends.length - 1);
    assert.ok(!row.some((rung, col) => rung && row[col + 1]), "이웃한 가로줄 없음");
  }
  assert.deepEqual(arrivals(rows, ends.length), ends);
}

test("2~6명의 모든 순열을 사다리로 만들 수 있다", () => {
  for (let n = 2; n <= 6; n += 1) {
    for (const ends of permutations(n)) assertValid(buildLadder(ends), ends);
  }
});

test("12명까지 사다리는 1:1 대응이다", () => {
  for (let n = 2; n <= MAX_PLAYERS; n += 1) {
    for (let i = 0; i < 200; i += 1) {
      const ends = shuffle([...Array(n).keys()]);
      const rows = buildLadder(ends);
      assertValid(rows, ends);
      assert.equal(new Set(arrivals(rows, n)).size, n);
    }
  }
});

test("가로줄이 어떻게 놓여도 두 사람이 같은 곳에 도착하지 않는다", () => {
  for (let i = 0; i < 500; i += 1) {
    const n = 2 + randomInt(11);
    const rows = Array.from({ length: 10 }, () => {
      const row = Array<boolean>(n - 1).fill(false);
      for (let col = 0; col < n - 1; col += 1) row[col] = !row[col - 1] && randomInt(2) === 0;
      return row;
    });
    assert.equal(new Set(arrivals(rows, n)).size, n);
  }
});

test("바뀌지 않는 순열에도 가로줄이 보인다", () => {
  assert.ok(buildLadder([0, 1]).flat().includes(true));
});

test("randomInt는 범위 안", () => {
  const seen = new Set(Array.from({ length: 500 }, () => randomInt(5)));
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4]);
});

test("입력 검사", () => {
  assert.deepEqual(parseSetup(" 가, 나 \n\n다 ", "커피 사기"), {
    ok: true,
    names: ["가", "나", "다"],
    prizes: ["커피 사기"],
  });
  const bad = (names: string, results: string) => assert.equal(parseSetup(names, results).ok, false);
  bad("가", "당번");
  bad(Array.from({ length: 13 }, (_, i) => `p${i}`).join(","), "당번");
  bad("가,가", "당번");
  bad("가,나", "");
  bad("가,나", "a,b,c");
  bad(`${"가".repeat(11)},나`, "당번");
  bad("가,나", "가".repeat(21));
});

test("남는 자리는 통과로 채운다", () => {
  const results = fillResults(["당번"], 4);
  assert.deepEqual(results.toSorted(), ["당번", FILLER, FILLER, FILLER].toSorted());
});
