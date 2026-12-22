import assert from "node:assert/strict";
import { test } from "vitest";
import { drawOrder, randomBelow } from "./draw.ts";

const DRAWS = 120_000;

test("12만 번 뽑으면 꼴찌와 1등 모두 각자 비율이 기대값 ±1%p 안이다", () => {
  for (const count of [2, 3, 7, 12]) {
    const last = new Array<number>(count).fill(0);
    const first = new Array<number>(count).fill(0);
    for (let i = 0; i < DRAWS; i++) {
      const order = drawOrder(count);
      first[order[0]]++;
      last[order[count - 1]]++;
    }
    for (const hits of [...first, ...last]) {
      assert.ok(Math.abs(hits / DRAWS - 1 / count) < 0.01, `${count}명: ${hits}`);
    }
  }
});

test("순위에는 모두가 한 번씩 들어간다", () => {
  for (let count = 2; count <= 12; count++) {
    assert.deepEqual(
      drawOrder(count).sort((a, b) => a - b),
      Array.from({ length: count }, (_, i) => i),
    );
  }
});

test("나머지 연산의 치우침이 생기는 값은 버리고 다시 뽑는다", () => {
  const values = [0xffffffff, 0xfffffffe, 7];
  assert.equal(randomBelow(3, () => values.shift() as number), 2, "2^32 - 1은 버린다");
  assert.deepEqual(values, [7]);
});
