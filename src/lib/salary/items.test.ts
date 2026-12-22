import assert from "node:assert/strict";
import { test } from "vitest";
import { countOf, DEFAULT_CHOICE, fillOf, ITEMS, parseChoice, priceOf } from "./items.ts";

test("번 돈을 물건 개수로 바꾸고 소수 첫째 자리에서 버린다", () => {
  assert.equal(countOf(10_499, 4_500), "2.3");
  assert.equal(countOf(0, 4_500), "0.0");
  assert.equal(countOf(4_499.9, 4_500), "0.9", "다 벌기 전에 한 잔이라고 하지 않는다");
  assert.equal(countOf(4_500 * 1234.56, 4_500), "1,234.5");
  assert.ok(Math.abs(fillOf(10_350, 4_500) - 0.3) < 1e-9);
});

test("값은 사용자가 바꿀 수 있고 잘못된 값은 기본값으로 돌아간다", () => {
  assert.equal(priceOf({ item: "coffee", prices: { coffee: 2_000 } }), 2_000);
  assert.equal(priceOf(DEFAULT_CHOICE), ITEMS.coffee.price);
  assert.deepEqual(parseChoice({ item: "gimbap", prices: { coffee: 0, gimbap: 3_500, gold: 1 } }), {
    item: "gimbap",
    prices: { gimbap: 3_500 },
  });
  assert.equal(parseChoice({ item: "gold" }), null);
  assert.equal(parseChoice(null), null);
});
