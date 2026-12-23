import assert from "node:assert/strict";
import { test } from "vitest";
import { QUESTIONS } from "../../content/nunchi/questions.ts";
import { DIFFERENT, SAME } from "../../content/nunchi/reactions.ts";
import { addDays, kstDate } from "../time.ts";
import {
  addAnswer,
  addLateGuess,
  addResults,
  answerOn,
  catchUpOf,
  EMPTY,
  FIRST_DAY,
  hitPercent,
  historyOf,
  majorityOf,
  missingDays,
  type NunchiState,
  type OpenResult,
  outcomeOf,
  parseResult,
  parseState,
  percents,
  questionOf,
  reactionOf,
  recentRecord,
  shareText,
  updateAnswer,
} from "./nunchi.ts";

const open = (a: number, b: number, guessA = 0): OpenResult => ({ enough: true, a, b, guessA });

test("질문은 180개이고 겹치지 않으며 버튼에 들어간다", () => {
  assert.equal(QUESTIONS.length, 180);
  assert.equal(new Set(QUESTIONS.map(({ text }) => text)).size, 180);
  QUESTIONS.forEach(({ id, text, a, b }, i) => {
    assert.equal(id, i + 1);
    assert.ok(text.length <= 45, text);
    assert.ok(a !== b && a.length <= 14 && b.length <= 14, text);
  });
});

test("첫날부터 순서대로 쓰고 끝나면 처음부터 돈다", () => {
  assert.equal(questionOf(FIRST_DAY).id, 1);
  assert.equal(questionOf(addDays(FIRST_DAY, 179)).id, 180);
  assert.equal(questionOf(addDays(FIRST_DAY, 180)).id, 1);
  assert.equal(questionOf(addDays(FIRST_DAY, -1)).id, 180);
});

test("KST 자정을 넘기면 새 질문이 나오고 방금 전 답의 결과를 찾는다", () => {
  const before = kstDate(new Date("2026-12-28T14:59:59Z"));
  const after = kstDate(new Date("2026-12-28T15:00:00Z"));
  const state = addResults(addAnswer(EMPTY, before, "a", "b"), { "2026-12-27": { enough: false } }, before);
  assert.deepEqual(missingDays(state, before), []);

  assert.equal(questionOf(after).id, questionOf(before).id + 1);
  assert.equal(answerOn(state, after), null);
  assert.deepEqual(missingDays(state, after), [before]);
  assert.deepEqual(addResults(state, { [before]: open(10, 20) }, after).results, { [before]: open(10, 20) });
});

test("첫 질문 전날의 결과는 답한 사람만 찾는다", () => {
  assert.deepEqual(missingDays(EMPTY, FIRST_DAY), []);
  assert.deepEqual(missingDays(EMPTY, addDays(FIRST_DAY, 1)), [FIRST_DAY]);
  const eve = addDays(FIRST_DAY, -1);
  assert.deepEqual(missingDays(addAnswer(EMPTY, eve, "a", "a"), FIRST_DAY), [eve]);
});

test("다수, 동률, 비율", () => {
  assert.equal(majorityOf(open(16, 15)), "a");
  assert.equal(majorityOf(open(15, 16)), "b");
  assert.equal(majorityOf(open(15, 15)), null);
  assert.deepEqual(percents(open(20, 11)), { a: 65, b: 35 });
  assert.equal(hitPercent(open(20, 10, 12)), 40);
  assert.equal(hitPercent(open(10, 20, 12)), 60);
  assert.equal(hitPercent(open(15, 15, 12)), null);
});

test("예측 결과", () => {
  assert.equal(outcomeOf({ guess: "a" }, open(20, 11)), "hit");
  assert.equal(outcomeOf({ guess: "b" }, open(20, 11)), "miss");
  assert.equal(outcomeOf({ guess: "a" }, open(15, 15)), "tie");
  assert.equal(outcomeOf({ guess: "a" }, { enough: false }), "few");
});

test("결과 읽기: 잘못된 값과 사람이 적은 날의 숫자는 버린다", () => {
  assert.deepEqual(parseResult({ enough: false, a: 3 }), { enough: false });
  assert.deepEqual(parseResult(open(20, 10, 30)), open(20, 10, 30));
  for (const bad of [null, "x", {}, open(6, 3), open(-1, 40), open(20, 10, 31), open(20.5, 10)]) {
    assert.equal(parseResult(bad), null);
  }
});

test("답하면 같은 쪽인지 다른 쪽인지에 맞는 한마디를 준다", () => {
  for (let i = -3; i < 20; i++) {
    const day = addDays(FIRST_DAY, i);
    assert.ok(SAME.includes(reactionOf({ day, choice: "a", guess: "a" })));
    assert.ok(DIFFERENT.includes(reactionOf({ day, choice: "b", guess: "a" })));
  }
});

test("하루에 한 번만 답하고, 저장했다 읽어도 같다", () => {
  const once = addAnswer(EMPTY, "2027-01-02", "a", "b");
  assert.equal(addAnswer(once, "2027-01-02", "b", "b"), once);
  const state = updateAnswer(once, "2027-01-02", { sent: true });
  assert.equal(answerOn(state, "2027-01-02")?.sent, true);
  assert.deepEqual(parseState(JSON.parse(JSON.stringify(state))), state);
});

test("깨진 저장값은 그 부분만 버린다", () => {
  assert.equal(parseState([]), null);
  assert.equal(parseState("x"), null);
  assert.deepEqual(
    parseState({
      answers: [{ day: "2027-13-01", choice: "a", guess: "a" }, { day: "2027-01-01", choice: "c", guess: "a" }, 3],
      results: { "2027-01-01": { enough: true }, nope: { enough: false } },
    }),
    EMPTY,
  );
});

function play(outcomes: ("hit" | "miss" | "tie" | "few")[]): NunchiState {
  let state = EMPTY;
  outcomes.forEach((outcome, i) => {
    const day = addDays("2027-01-01", i);
    state = addAnswer(state, day, "a", outcome === "miss" ? "b" : "a");
    const result = outcome === "few" ? { enough: false as const } : outcome === "tie" ? open(15, 15) : open(20, 10);
    state = addResults(updateAnswer(state, day, { opened: true }), { [day]: result }, addDays(day, 1));
  });
  return state;
}

test("기록은 맞고 틀린 최근 일곱 번만 센다", () => {
  const state = play(["miss", "hit", "hit", "few", "miss", "tie", "hit", "hit", "miss", "hit"]);
  const history = historyOf(state, "2027-01-11");
  assert.equal(history[0].answer.day, "2027-01-10");
  assert.deepEqual(recentRecord(history), { hits: 5, total: 7 });
});

test("열지 않은 어제 결과는 기록에 미리 나오지 않는다", () => {
  const state = updateAnswer(play(["hit", "hit"]), "2027-01-02", { opened: false });
  assert.deepEqual(recentRecord(historyOf(state, "2027-01-03")), { hits: 1, total: 1 });
  assert.deepEqual(recentRecord(historyOf(state, "2027-01-04")), { hits: 2, total: 2 });
});

/** 어제는 지나치고 오늘 온 사람 */
const skipped = (result: Parameters<typeof addResults>[1][string], today = "2027-01-03") =>
  addResults(EMPTY, { [addDays(today, -1)]: result }, today);

test("어제를 지나친 사람은 오늘 답한 뒤에 어제 다수를 한 번 맞혀 본다", () => {
  const today = "2027-01-03";
  const fresh = skipped(open(4, 6, 3));
  assert.deepEqual(catchUpOf(fresh, today), { day: "2027-01-02", result: open(4, 6, 3), majority: "b", guess: null });
  assert.equal(addLateGuess(fresh, today, "b"), fresh);

  const answered = addAnswer(fresh, today, "a", "a");
  const guessed = addLateGuess(answered, today, "a");
  assert.equal(catchUpOf(guessed, today)?.guess, "a");
  assert.equal(addLateGuess(guessed, today, "b"), guessed);
  assert.deepEqual(parseState(JSON.parse(JSON.stringify(guessed))), guessed);
});

test("맞혀 볼 것이 없는 날: 어제 답함, 9명, 동률, 결과 없음, 첫 질문 전날", () => {
  const today = "2027-01-03";
  const voted = addResults(addAnswer(EMPTY, "2027-01-02", "a", "b"), { "2027-01-02": open(20, 10) }, today);
  assert.equal(catchUpOf(voted, today), null);
  assert.equal(catchUpOf(skipped({ enough: false }), today), null);
  assert.equal(catchUpOf(skipped(open(15, 15)), today), null);
  assert.equal(catchUpOf(EMPTY, today), null);
  assert.equal(catchUpOf(skipped(open(20, 10), FIRST_DAY), FIRST_DAY), null);
  assert.notEqual(catchUpOf(skipped(open(20, 10), addDays(FIRST_DAY, 1)), addDays(FIRST_DAY, 1)), null);

  const stuck = addAnswer(skipped(open(15, 15)), today, "a", "a");
  assert.equal(addLateGuess(stuck, today, "a"), stuck);
});

test("뒤늦게 맞혀 본 것은 예측 기록에 섞이지 않고 다음 날에는 묻지 않는다", () => {
  const today = "2027-01-03";
  const guessed = addLateGuess(addAnswer(skipped(open(20, 10)), today, "a", "a"), today, "a");
  assert.deepEqual(historyOf(guessed, today), []);

  const next = addResults(guessed, { [today]: open(20, 10) }, "2027-01-04");
  assert.equal(catchUpOf(next, "2027-01-04"), null);
  assert.deepEqual(recentRecord(historyOf(updateAnswer(next, today, { opened: true }), "2027-01-04")), { hits: 1, total: 1 });
  assert.equal(parseState({ lateGuess: { day: "2027-01-02", guess: "c" } })?.lateGuess, null);
});

test("공유 글에는 질문과 선택지만 있다", () => {
  const question = questionOf("2026-12-29");
  assert.equal(shareText(question).split("\n").length, 4);
  assert.ok(shareText(question).includes(question.text));
});
