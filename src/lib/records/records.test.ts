import assert from "node:assert/strict";
import { test } from "vitest";
import { EMPTY as NO_ATTENDANCE } from "../attendance/attendance.ts";
import { puzzleFor } from "../kaltoe/daily.ts";
import { type DayRecord, EMPTY_DAY, EMPTY_STORE, parseStore, withDay } from "../kaltoe/record.ts";
import { gradeOf } from "../kaltoe/result.ts";
import { addAnswer, addResults, EMPTY as NO_NUNCHI, historyOf, parseState, updateAnswer } from "../nunchi/nunchi.ts";
import { addDays } from "../time.ts";
import { RANKS } from "../typing/rank.ts";
import {
  EMPTY_LEDGER,
  type Grade,
  GRADES,
  isEmpty,
  type Ledger,
  mergeKaltoe,
  mergeNunchi,
  parseLedger,
  summarize,
  withTyping,
} from "./records.ts";

/** 최단이 10걸음인 판으로 친다. */
const gradeFor = (_date: string, steps: number): Grade => gradeOf(steps, 10);
const out = (steps: number): DayRecord => ({ ...EMPTY_DAY, started: true, best: { steps, caught: 0 } });
const countOf = (ledger: Ledger, grade: Grade) =>
  summarize(ledger, NO_ATTENDANCE, "2027-03-01").kaltoe?.grades.find((item) => item.grade === grade)?.count;

test("등급 이름은 칼퇴의 등급과 같다", () => {
  assert.deepEqual([0, 1, 3, 6].map((extra) => gradeOf(10 + extra, 10)), GRADES);
});

test("나간 판만 옮겨 적고, 다시 읽어도 두 번 세지 않는다", () => {
  const days = {
    "2027-01-04": out(10),
    "2027-01-05": out(12),
    "2027-01-06": { moves: "uu", caught: 2, started: true, best: null },
  };
  const ledger = mergeKaltoe(EMPTY_LEDGER, days, gradeFor);
  assert.deepEqual(ledger.kaltoe, {
    "2027-01-04": { steps: 10, grade: "칼퇴" },
    "2027-01-05": { steps: 12, grade: "정시 퇴근" },
  });
  assert.equal(mergeKaltoe(ledger, days, gradeFor), ledger);
});

test("같은 판을 더 적은 걸음으로 나가면 등급이 오르고, 더 걸은 기록으로는 바뀌지 않는다", () => {
  const first = mergeKaltoe(EMPTY_LEDGER, { "2027-01-04": out(17) }, gradeFor);
  assert.equal(first.kaltoe["2027-01-04"].grade, "야근 확정");
  const better = mergeKaltoe(first, { "2027-01-04": out(10) }, gradeFor);
  assert.deepEqual(better.kaltoe["2027-01-04"], { steps: 10, grade: "칼퇴" });
  assert.equal(mergeKaltoe(better, { "2027-01-04": out(14) }, gradeFor), better);
  assert.equal(summarize(better, NO_ATTENDANCE, "2027-01-05").kaltoe?.out, 1);
});

test("칼퇴가 30판만 남겨도 누적 횟수는 줄지 않는다", () => {
  let store = EMPTY_STORE;
  let ledger = EMPTY_LEDGER;
  for (let i = 0; i < 45; i++) {
    store = withDay(store, addDays("2027-01-01", i), out(i % 3 === 0 ? 10 : 13));
    ledger = mergeKaltoe(ledger, store.days, gradeFor);
  }
  assert.equal(Object.keys(store.days).length, 30);
  assert.equal(store.days["2027-01-01"], undefined);
  const { kaltoe } = summarize(ledger, NO_ATTENDANCE, "2027-03-01");
  assert.equal(kaltoe?.out, 45);
  assert.deepEqual(kaltoe?.grades, [
    { grade: "칼퇴", count: 15 },
    { grade: "정시 퇴근", count: 0 },
    { grade: "눈치 퇴근", count: 30 },
    { grade: "야근 확정", count: 0 },
  ]);
  // 지워진 날을 지난 판으로 다시 풀어도 한 판이다.
  const again = mergeKaltoe(ledger, withDay(store, "2027-01-02", out(10)).days, gradeFor);
  assert.equal(summarize(again, NO_ATTENDANCE, "2027-03-01").kaltoe?.out, 45);
  assert.equal(countOf(again, "칼퇴"), 16);
});

test("이 칸이 생기기 전의 칼퇴 저장값을 그대로 읽어 옮긴다", () => {
  // 이전 버전이 브라우저에 남긴 모양. 모르는 항목과 깨진 날이 섞여 있어도 된다.
  const saved = JSON.parse(
    JSON.stringify({
      guided: true,
      days: {
        "2026-12-28": { moves: "rrdd", caught: 1, started: true, best: { steps: 9, caught: 1 } },
        "2026-12-29": { moves: "", caught: 0, started: false, best: null },
        "2026-12-30": { moves: "zz", caught: 0, best: { steps: 3, caught: 0 } },
        언젠가: { moves: "", caught: 0, best: { steps: 3, caught: 0 } },
      },
    }),
  );
  const store = parseStore(saved);
  assert.ok(store);
  const ledger = mergeKaltoe(EMPTY_LEDGER, store.days, (date, steps) => gradeOf(steps, puzzleFor(date).best));
  assert.deepEqual(Object.keys(ledger.kaltoe), ["2026-12-28"]);
  assert.ok(GRADES.includes(ledger.kaltoe["2026-12-28"].grade));
  // 장부를 저장했다 읽어도 같다.
  assert.deepEqual(parseLedger(JSON.parse(JSON.stringify(ledger))), ledger);
});

test("눈치는 결과가 나온 날만 세고, 14일이 지나 지워져도 남는다", () => {
  let state = NO_NUNCHI;
  let ledger = EMPTY_LEDGER;
  const first = "2027-01-01";
  for (let i = 0; i < 20; i++) {
    const day = addDays(first, i);
    state = addAnswer(state, day, "a", i % 2 === 0 ? "a" : "b");
    // 다음 날 결과가 오고 열어 본다. 다수는 늘 a. 5일째는 사람이 적어 접혔고 6일째는 동률이다.
    const result = i === 4 ? { enough: false as const } : { enough: true as const, a: i === 5 ? 10 : 30, b: 10, guessA: 15 };
    state = updateAnswer(addResults(state, { [day]: result }, addDays(day, 1)), day, { opened: true });
    ledger = mergeNunchi(ledger, historyOf(state, addDays(day, 1)));
  }
  assert.equal(state.answers.length, 14);
  // 20일 가운데 접힌 날과 동률을 뺀 18일, 짝수 번째(0부터)에 맞혔다.
  assert.deepEqual(summarize(ledger, NO_ATTENDANCE, "2027-02-01").nunchi, { hits: 9, total: 18 });
  assert.equal(mergeNunchi(ledger, historyOf(state, "2027-02-01")), ledger);
});

test("아직 열어 보지 않은 어제 결과와 오늘 답은 세지 않는다", () => {
  let state = addAnswer(NO_NUNCHI, "2027-01-04", "a", "a");
  state = addResults(state, { "2027-01-04": { enough: true, a: 30, b: 10, guessA: 20 } }, "2027-01-05");
  assert.equal(mergeNunchi(EMPTY_LEDGER, historyOf(state, "2027-01-04")), EMPTY_LEDGER);
  assert.equal(mergeNunchi(EMPTY_LEDGER, historyOf(state, "2027-01-05")), EMPTY_LEDGER);
  const opened = updateAnswer(state, "2027-01-04", { opened: true });
  assert.deepEqual(mergeNunchi(EMPTY_LEDGER, historyOf(opened, "2027-01-05")).nunchi, { "2027-01-04": true });
  // 이전 버전의 저장값도 같은 길로 읽는다.
  const old = parseState(JSON.parse(JSON.stringify(opened)));
  assert.ok(old);
  assert.deepEqual(mergeNunchi(EMPTY_LEDGER, historyOf(old, "2027-01-06")).nunchi, { "2027-01-04": true });
});

test("타자는 최고 타수를 낸 판의 직급을 보여 주고, 정확도를 모르면 타수만 보여 준다", () => {
  const attendance = { ...NO_ATTENDANCE, best: { typing: 352 } };
  // 이 칸이 생기기 전의 최고 기록
  assert.deepEqual(summarize(EMPTY_LEDGER, attendance, "2027-01-05").typing, { cpm: 352, rank: null });
  const slower = withTyping(EMPTY_LEDGER, { cpm: 300, accuracy: 99 });
  assert.deepEqual(summarize(slower, attendance, "2027-01-05").typing, { cpm: 352, rank: null });
  const best = withTyping(slower, { cpm: 352, accuracy: 91 });
  assert.equal(summarize(best, attendance, "2027-01-05").typing?.rank?.title, "마감 5분 전의 과장");
  assert.equal(withTyping(best, { cpm: 352, accuracy: 100 }), best);
  assert.ok(RANKS.some((rank) => rank.title === "마감 5분 전의 과장"));
  assert.equal(summarize(EMPTY_LEDGER, NO_ATTENDANCE, "2027-01-05").typing, null);
});

test("출근 날 수와 빈 기록", () => {
  const none = summarize(EMPTY_LEDGER, NO_ATTENDANCE, "2027-01-05");
  assert.deepEqual(none, { days: { month: 0, total: 0 }, kaltoe: null, nunchi: null, typing: null });
  assert.ok(isEmpty(none));
  const some = summarize(EMPTY_LEDGER, { dates: ["2026-12-30", "2027-01-04", "2027-01-05"], best: {} }, "2027-01-05");
  assert.deepEqual(some.days, { month: 2, total: 3 });
  assert.ok(!isEmpty(some));
});

test("깨진 장부는 쓸 수 있는 부분만 읽는다", () => {
  for (const data of [null, "", 3, []]) assert.equal(parseLedger(data), null);
  assert.deepEqual(parseLedger({}), EMPTY_LEDGER);
  assert.deepEqual(
    parseLedger({
      kaltoe: {
        "2027-01-04": { steps: 10, grade: "칼퇴" },
        "2027-01-05": { steps: -1, grade: "칼퇴" },
        "2027-01-06": { steps: 10, grade: "조퇴" },
        어제: { steps: 10, grade: "칼퇴" },
      },
      nunchi: { "2027-01-04": true, "2027-01-05": "yes", 그제: false },
      typing: { cpm: 300, accuracy: 120 },
    }),
    { kaltoe: { "2027-01-04": { steps: 10, grade: "칼퇴" } }, nunchi: { "2027-01-04": true }, typing: null },
  );
});
