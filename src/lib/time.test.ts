import assert from "node:assert/strict";
import { test } from "vitest";
import { addDays, daysBetween, isDate, kstDate, weekdayOf } from "./time.ts";

test("KST 자정에 날짜가 바뀐다", () => {
  assert.equal(kstDate(new Date("2026-12-24T14:59:59.999Z")), "2026-12-24");
  assert.equal(kstDate(new Date("2026-12-24T15:00:00.000Z")), "2026-12-25");
});

test("날짜 계산은 달과 해를 넘는다", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(daysBetween("2026-12-26", "2027-01-02"), 7);
  assert.equal(daysBetween("2027-01-02", "2026-12-26"), -7);
});

test("요일은 월요일이 0", () => {
  assert.equal(weekdayOf("2026-12-21"), 0);
  assert.equal(weekdayOf("2026-12-27"), 6);
});

test("달력에 없는 날짜를 거른다", () => {
  assert.ok(isDate("2028-02-29"));
  for (const value of ["2027-02-29", "2026-13-01", "2026-1-1", "", null, 20261222]) assert.ok(!isDate(value));
});
