import assert from "node:assert/strict";
import { test } from "vitest";
import { gameRates, percent, returnRate } from "./rates.ts";

const row = (event: string, slug: string, count: number) => ({ event, slug, count });

test("게임별 완주율과 공유율", () => {
  const rows = [
    row("start", "kaltoe", 6),
    row("start", "kaltoe", 4),
    row("complete", "kaltoe", 7),
    row("share", "kaltoe", 1),
    row("pageview", "race", 9),
  ];
  assert.deepEqual(gameRates(rows), [
    { slug: "kaltoe", start: 10, complete: 7, share: 1, completeRate: 0.7, shareRate: 1 / 7 },
  ]);
});

test("나눌 것이 없으면 비율이 없다", () => {
  assert.equal(gameRates([row("share", "liar", 1)])[0].shareRate, null);
  assert.equal(returnRate([]).rate, null);
  assert.equal(percent(null), "-");
  assert.equal(percent(0.125), "12.5%");
});

test("7일 재방문율", () => {
  assert.deepEqual(returnRate([row("first", "home", 8), row("first", "liar", 2), row("return7", "home", 3)]), {
    first: 10,
    return7: 3,
    rate: 0.3,
  });
});
