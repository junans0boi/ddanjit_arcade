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
const day: SalaryInput = {
  monthly: 3_000_000,
  start: "09:00",
  end: "18:00",
  workDays: 20,
  offDays: [0, 6],
  lunch: null,
};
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
    { lunch: "" },
    { lunch: "24:00" },
    { start: "12:00", end: "13:00", lunch: "12:00" },
    { start: "12:10", end: "12:50", lunch: "12:00" },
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

const lunchDay: SalaryInput = { ...day, lunch: "12:00" };
const pick = (input: SalaryInput, when: Date) => {
  const { earned, progress, onBreak, breakLeft, secondsLeft } = earningsAt(input, when);
  return { earned, progress, onBreak, breakLeft, secondsLeft };
};

test("점심 1시간 동안 금액이 멈추고 하루 몫은 그대로다", () => {
  // 9시간 중 8시간만 센다. 1초에 오르는 금액이 그만큼 커진다.
  assert.equal(earningsAt(lunchDay, at(22, "10:00")).perSecond, 150_000 / (8 * 3600));
  assert.deepEqual(pick(lunchDay, at(22, "11:00")), {
    earned: 37_500,
    progress: 0.25,
    onBreak: false,
    breakLeft: 0,
    secondsLeft: 7 * 3600,
  });
  const before = earningsAt(lunchDay, at(22, "12:00"));
  const during = earningsAt(lunchDay, at(22, "12:40"));
  assert.deepEqual([before.onBreak, before.earned, before.breakLeft], [true, 56_250, 3600]);
  assert.deepEqual([during.phase, during.onBreak, during.earned, during.breakLeft], ["working", true, 56_250, 20 * 60]);
  // 퇴근까지 남은 시간은 점심과 상관없이 시계대로 간다.
  assert.equal(during.secondsLeft, (5 * 60 + 20) * 60);
  assert.deepEqual(pick(lunchDay, at(22, "13:00")), {
    earned: 56_250,
    progress: 0.375,
    onBreak: false,
    breakLeft: 0,
    secondsLeft: 5 * 3600,
  });
  assert.equal(earningsAt(lunchDay, at(22, "14:00")).earned, 75_000);
  const done = earningsAt(lunchDay, at(22, "18:00"));
  assert.deepEqual([done.phase, done.earned, done.progress, done.onBreak], ["done", 150_000, 1, false]);
});

test("점심을 빼지 않으면 전과 똑같이 센다", () => {
  const noon = earningsAt(day, at(22, "12:30"));
  assert.deepEqual([noon.onBreak, noon.breakLeft, noon.perSecond], [false, 0, 150_000 / (9 * 3600)]);
});

test("야간 근무의 식사 시간은 자정 앞뒤 어디에 있어도 맞게 뺀다", () => {
  // 22:00~06:00, 00:30부터 한 시간. 8시간 중 7시간을 센다.
  const late: SalaryInput = { ...night, lunch: "00:30" };
  assert.equal(earningsAt(late, at(22, "23:45")).earned, (150_000 * 1.75) / 7);
  const midnight = earningsAt(late, at(23, "00:00"));
  assert.deepEqual([midnight.fromYesterday, midnight.onBreak, midnight.earned], [true, false, (150_000 * 2) / 7]);
  const meal = earningsAt(late, at(23, "01:00"));
  assert.deepEqual([meal.onBreak, meal.breakLeft, meal.earned], [true, 30 * 60, (150_000 * 2.5) / 7]);
  assert.equal(earningsAt(late, at(23, "01:30")).onBreak, false);
  assert.equal(earningsAt(late, at(23, "02:30")).earned, (150_000 * 3.5) / 7);
  assert.deepEqual([phase(late, at(23, "06:00")), earningsAt(late, at(23, "06:00")).earned], ["done", 150_000]);

  // 식사 시간이 자정에 걸친다. 23:30~00:30
  const across: SalaryInput = { ...night, lunch: "23:30" };
  assert.deepEqual(pick(across, at(22, "23:59")).onBreak, true);
  const after = earningsAt(across, at(23, "00:15"));
  assert.deepEqual([after.fromYesterday, after.onBreak, after.breakLeft, after.earned], [true, true, 15 * 60, (150_000 * 1.5) / 7]);
  assert.equal(earningsAt(across, at(23, "01:30")).earned, (150_000 * 2.5) / 7);

  // 자정 전의 식사 시간. 자정 뒤에는 이미 뺀 만큼만 빠져 있다.
  const early: SalaryInput = { ...night, lunch: "22:30" };
  assert.equal(earningsAt(early, at(23, "02:00")).earned, (150_000 * 3) / 7);
});

test("근무 밖의 점심은 빼지 않고, 걸친 만큼만 뺀다", () => {
  // 오후 근무자의 12시 점심은 근무 밖이다.
  const afternoon: SalaryInput = { ...day, start: "14:00", end: "22:00", lunch: "12:00" };
  assert.equal(earningsAt(afternoon, at(22, "18:00")).earned, 75_000);
  assert.equal(earningsAt(afternoon, at(22, "12:30")).onBreak, false);
  // 야간 근무자의 12시도 마찬가지다.
  assert.equal(earningsAt({ ...night, lunch: "12:00" }, at(23, "02:00")).earned, 75_000);
  // 12:30에 출근하면 13:00까지 30분만 점심이다. 5.5시간 중 5시간을 센다.
  const half: SalaryInput = { ...day, start: "12:30", end: "18:00", lunch: "12:00" };
  const open = earningsAt(half, at(22, "12:45"));
  assert.deepEqual([open.onBreak, open.earned, open.breakLeft], [true, 0, 15 * 60]);
  assert.equal(earningsAt(half, at(22, "15:30")).earned, 75_000);
  // 퇴근 30분 전에 시작하는 점심도 30분만 뺀다.
  const tail: SalaryInput = { ...day, lunch: "17:30" };
  assert.equal(earningsAt(tail, at(22, "17:30")).earned, 150_000);
  assert.equal(earningsAt(tail, at(22, "17:45")).onBreak, true);
});

test("점심 빼기가 없던 때의 저장값은 빼지 않는 것으로 읽는다", () => {
  const old = { monthly: 3_000_000, start: "09:00", end: "18:00", workDays: 20, offDays: [0, 6] };
  assert.deepEqual(parseSaved(old), day);
  assert.deepEqual(parseSaved({ ...old, lunch: "12:00" }), lunchDay);
  assert.equal(parseSaved({ ...old, lunch: "noon" })?.lunch, null);
  assert.equal(parseSaved({ ...old, lunch: 12 })?.lunch, null);
});
