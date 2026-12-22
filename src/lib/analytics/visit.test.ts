import assert from "node:assert/strict";
import { test } from "vitest";
import { nextVisit, parseVisit, type Visit } from "./visit.ts";

const FIRST = "2026-12-26";
const fresh: Visit = { first: FIRST, returned: false };

test("첫 방문을 한 번만 센다", () => {
  assert.deepEqual(nextVisit(null, FIRST), { visit: fresh, event: "first" });
  assert.deepEqual(nextVisit(fresh, FIRST), { visit: fresh, event: null });
});

test("1~7일 뒤 다른 날에 처음 다시 온 것만 센다", () => {
  const back = nextVisit(fresh, "2026-12-27");
  assert.equal(back.event, "return7");
  assert.equal(nextVisit(back.visit, "2026-12-28").event, null);
  assert.equal(nextVisit(fresh, "2027-01-02").event, "return7");
  assert.equal(nextVisit(fresh, "2027-01-03").event, null);
  assert.equal(nextVisit(fresh, "2026-12-25").event, null, "기기 시계가 뒤로 간 경우");
});

test("저장값 읽기", () => {
  assert.deepEqual(parseVisit(fresh), fresh);
  for (const data of [null, 1, {}, { first: "x", returned: true }]) assert.equal(parseVisit(data), null);
});
