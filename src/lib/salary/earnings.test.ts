import assert from "node:assert/strict";
import { test } from "vitest";
import {
  type DayOverride,
  earningsAt,
  formatDuration,
  formatWon,
  localDate,
  parseHidden,
  parseSaved,
  parseTime,
  type SalaryInput,
  suggestWorkDays,
  validate,
} from "./earnings.ts";

/** 2026-12-21은 월요일. 주말은 26일(토), 27일(일) */
const at = (day: number, time: string) => new Date(2026, 11, day, 0, 0, parseTime(time)!);
const day: SalaryInput = { monthly: 3_000_000, start: "09:00", end: "18:00", workDays: 20, offDays: [0, 6] };
const night: SalaryInput = { ...day, start: "22:00", end: "06:00" };
const phase = (input: SalaryInput, when: Date, override?: DayOverride) => earningsAt(input, when, override).phase;

test("출근 전에는 0, 근무 중에는 계속 오르고, 퇴근 뒤에는 하루 몫에서 멈춘다", () => {
  const before = earningsAt(day, at(22, "08:59"));
  assert.deepEqual([before.phase, before.earned, before.secondsLeft], ["before", 0, 60]);
  assert.deepEqual([phase(day, at(22, "09:00")), earningsAt(day, at(22, "09:00")).earned], ["working", 0]);
  const noon = earningsAt(day, at(22, "13:30"));
  assert.deepEqual([noon.earned, noon.progress, noon.secondsLeft], [75_000, 0.5, 4.5 * 3600]);
  const step = earningsAt(day, new Date(2026, 11, 22, 10, 0, 0, 500)).earned - earningsAt(day, at(22, "10:00")).earned;
  assert.ok(Math.abs(step - 150_000 / (9 * 3600) / 2) < 1e-6);
  const done = earningsAt(day, at(22, "18:00"));
  assert.deepEqual([done.phase, done.earned, done.secondsLeft], ["done", 150_000, 0]);
});

test("낮 근무는 자정이 지나면 새날이 된다", () => {
  assert.equal(phase(day, at(22, "23:59")), "done");
  assert.equal(phase(day, at(23, "00:00")), "before");
  assert.equal(earningsAt(day, at(23, "00:00")).earned, 0);
  // 금요일 자정 뒤는 쉬는 토요일
  assert.equal(phase(day, at(25, "23:59")), "done");
  assert.equal(phase(day, at(26, "00:00")), "off");
});

test("야간 근무는 자정을 넘어 이어진다", () => {
  assert.equal(earningsAt(night, at(22, "23:00")).earned, 150_000 / 8);
  const midnight = earningsAt(night, at(23, "00:00"));
  assert.deepEqual([midnight.phase, midnight.earned, midnight.secondsLeft], ["working", 150_000 / 4, 6 * 3600]);
  assert.equal(earningsAt(night, at(23, "02:00")).earned, 75_000);
  assert.deepEqual([phase(night, at(23, "06:00")), earningsAt(night, at(23, "21:59")).earned], ["done", 150_000]);
  assert.deepEqual([phase(night, at(23, "22:00")), earningsAt(night, at(23, "22:00")).earned], ["working", 0]);
});

test("야간 근무의 휴무일은 출근하는 날로 따진다", () => {
  // 금요일 밤 출근은 토요일 새벽까지 이어진다
  assert.equal(phase(night, at(26, "02:00")), "working");
  // 다음 출근이 없으면 퇴근한 날이 끝날 때까지 총액을 보여 준다
  assert.equal(phase(night, at(26, "23:59")), "done");
  assert.equal(phase(night, at(27, "02:00")), "off");
  // 월요일 새벽은 일요일 밤 근무가 없었으므로 아직 출근 전
  assert.equal(phase(night, at(28, "02:00")), "before");
});

test("자정에 끝나는 근무", () => {
  const evening = { ...day, start: "15:00", end: "00:00" };
  assert.equal(earningsAt(evening, at(22, "23:59")).secondsLeft, 60);
  assert.deepEqual([phase(evening, at(23, "00:00")), earningsAt(evening, at(23, "00:00")).earned], ["done", 150_000]);
  assert.equal(phase(evening, at(23, "15:00")), "working");
});

test("휴무일에는 오르지 않고, 오늘만 바꿀 수 있다", () => {
  const off = earningsAt(day, at(26, "13:30"));
  assert.deepEqual([off.phase, off.earned, off.progress], ["off", 0, 0]);
  assert.equal(phase(day, at(26, "13:30"), { date: "2026-12-26", work: true }), "working");
  assert.equal(phase(day, at(22, "13:30"), { date: "2026-12-22", work: false }), "off");
  assert.equal(phase(day, at(23, "13:30"), { date: "2026-12-22", work: false }), "working");
  assert.equal(localDate(at(22, "00:00")), "2026-12-22");
});

test("한 달과 한 해가 넘어가는 자정", () => {
  assert.equal(earningsAt(night, new Date(2027, 0, 1, 2, 0)).phase, "working");
  assert.equal(phase(night, new Date(2027, 0, 1, 2, 0), { date: "2026-12-31", work: false }), "before");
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
    { offDays: [0, 1, 2, 3, 4, 5, 6] },
  ]) {
    assert.notEqual(validate({ ...day, ...patch }), null, JSON.stringify(patch));
  }
});

test("쉬는 요일에서 한 달 근무일을 어림한다", () => {
  assert.equal(suggestWorkDays([0, 6]), 21);
  assert.equal(suggestWorkDays([0]), 26);
  assert.equal(suggestWorkDays([]), 30);
});

test("저장값 읽기와 표기", () => {
  assert.deepEqual(parseSaved({ ...day }), day);
  assert.deepEqual(parseSaved({ ...day, offDays: [6, "x", 9, 6] })?.offDays, [6]);
  assert.deepEqual(parseSaved({ ...day, offDays: undefined })?.offDays, [0, 6]);
  for (const data of [null, "", 3, {}, { monthly: -1 }]) assert.equal(parseSaved(data), null);
  assert.equal(formatWon(1_234_567.9), "1,234,567원");
  assert.equal(formatDuration(3 * 3600 + 12 * 60 + 4.2), "3시간 12분 05초");
  assert.equal(formatDuration(59.5), "1분 00초");
  assert.equal(formatDuration(8), "8초");
});

test("금액 가리기 저장값은 참·거짓만 받는다", () => {
  assert.deepEqual([parseHidden(true), parseHidden(false)], [true, false]);
  for (const data of [null, "true", 1, {}]) assert.equal(parseHidden(data), null);
});
