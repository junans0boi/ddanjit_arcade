import assert from "node:assert/strict";
import { test } from "vitest";
import { earningsAt, formatWon, parseSaved, parseTime, type SalaryInput, validate } from "./earnings.ts";

const day: SalaryInput = { monthly: 3_000_000, start: "09:00", end: "18:00", workDays: 20 };
const night: SalaryInput = { ...day, start: "22:00", end: "06:00" };
const at = (time: string, seconds = 0) => parseTime(time)! + seconds;

test("출근 전에는 0, 근무 중에는 초 단위로 오르고, 퇴근 뒤에는 하루 몫에서 멈춘다", () => {
  assert.equal(earningsAt(day, at("08:59")).earned, 0);
  assert.equal(earningsAt(day, at("08:59")).phase, "before");
  assert.equal(earningsAt(day, at("09:00")).earned, 0);
  assert.equal(earningsAt(day, at("13:30")).earned, 75_000);
  const one = earningsAt(day, at("10:00", 1)).earned - earningsAt(day, at("10:00")).earned;
  assert.ok(Math.abs(one - 150_000 / (9 * 3600)) < 1e-6);
  assert.deepEqual([earningsAt(day, at("18:00")).phase, earningsAt(day, at("23:59")).earned], ["done", 150_000]);
});

test("야간 근무는 자정을 넘어 이어진다", () => {
  assert.equal(earningsAt(night, at("23:00")).earned, 150_000 / 8);
  assert.equal(earningsAt(night, at("02:00")).earned, 150_000 / 2);
  assert.equal(earningsAt(night, at("02:00")).phase, "working");
  assert.equal(earningsAt(night, at("07:00")).earned, 150_000);
  assert.equal(earningsAt(night, at("21:59")).phase, "done");
  assert.equal(earningsAt(night, at("22:00")).earned, 0);
});

test("잘못된 입력을 거른다", () => {
  assert.equal(validate(day), null);
  for (const patch of [
    { monthly: 0 },
    { monthly: NaN },
    { monthly: 1e11 },
    { start: "" },
    { start: "25:00" },
    { end: "09:00" },
    { workDays: 0 },
    { workDays: 32 },
    { workDays: 20.5 },
  ]) {
    assert.notEqual(validate({ ...day, ...patch }), null, JSON.stringify(patch));
  }
});

test("저장값 읽기와 금액 표기", () => {
  assert.deepEqual(parseSaved(JSON.stringify(day)), day);
  for (const raw of ["", "{", "null", "{}", '{"monthly":-1}']) assert.equal(parseSaved(raw), null);
  assert.equal(formatWon(1_234_567.9), "₩1,234,567");
});
