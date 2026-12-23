import assert from "node:assert/strict";
import { test } from "vitest";
import { drawOrder, randomBelow } from "./draw.ts";
import { MAX_RUNNERS } from "./roster.ts";
import { drawTicket } from "./ticket.ts";

const DRAWS = 120_000;

test("12만 번 뽑으면 꼴찌와 1등 모두 각자 비율이 기대값 ±1%p 안이다", () => {
  for (const count of [2, 3, 7, 12, 13, MAX_RUNNERS]) {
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

test("30명에서 모든 등수가 모두에게 같은 확률로 돌아간다", () => {
  const count = MAX_RUNNERS;
  // 사람마다 등수마다 몇 번 나왔는지
  const hits = Array.from({ length: count }, () => new Array<number>(count).fill(0));
  for (let i = 0; i < DRAWS; i++) drawOrder(count).forEach((runner, rank) => hits[runner][rank]++);
  const expected = DRAWS / count;
  let chi = 0;
  for (const row of hits) {
    for (const seen of row) {
      assert.ok(Math.abs(seen / DRAWS - 1 / count) < 0.003, `${seen}`);
      chi += (seen - expected) ** 2 / expected;
    }
  }
  // 자유도 29×29=841인 카이제곱. 평균 841, 표준편차 41이라 1050을 넘으면 치우친 것이다.
  assert.ok(chi < 1050, `chi ${chi}`);
});

test("경주표로 뽑아도 뽑힐 확률은 같다", () => {
  const count = MAX_RUNNERS;
  const draws = 60_000;
  for (const mode of ["last", "first"] as const) {
    const picked = new Array<number>(count).fill(0);
    for (let i = 0; i < draws; i++) {
      const { order } = drawTicket(count, mode, 0);
      picked[mode === "last" ? order[count - 1] : order[0]]++;
    }
    for (const seen of picked) assert.ok(Math.abs(seen / draws - 1 / count) < 0.01, `${mode}: ${seen}`);
  }
});

test("순위에는 모두가 한 번씩 들어간다", () => {
  for (let count = 2; count <= MAX_RUNNERS; count++) {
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
