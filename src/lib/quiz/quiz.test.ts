import assert from "node:assert/strict";
import { test } from "vitest";
import { CHOSUNG_ITEMS } from "../../content/quiz/chosung.ts";
import { PROVERB_ITEMS } from "../../content/quiz/proverbs.ts";
import { kstDate } from "../time.ts";
import {
  dayIndex,
  FIRST_DATE,
  guessError,
  initialsOf,
  markGuess,
  parseProgress,
  puzzlesFor,
  resultText,
  statusOf,
} from "./quiz.ts";

const dateAt = (offset: number) => new Date(Date.parse(FIRST_DATE) + offset * 86_400_000).toISOString().slice(0, 10);

test("KST 날짜가 바뀌면 새 문제", () => {
  const before = puzzlesFor(kstDate(new Date("2027-01-24T14:59:59Z")));
  const after = puzzlesFor(kstDate(new Date("2027-01-24T15:00:00Z")));
  assert.notEqual(before.chosung.answer, after.chosung.answer);
  assert.notEqual(before.proverb.solution, after.proverb.solution);
});

test("첫 문제일부터 90일 동안 겹치지 않고, 앞뒤로는 순환한다", () => {
  const days = Array.from({ length: 90 }, (_, i) => puzzlesFor(dateAt(i)));
  assert.equal(new Set(days.map((day) => day.chosung.answer)).size, 90);
  assert.equal(new Set(days.map((day) => day.proverb.solution)).size, 90);
  assert.equal(dayIndex(FIRST_DATE, 90), 0);
  assert.equal(dayIndex(dateAt(-1), 90), 89);
  assert.equal(dayIndex(dateAt(90), 90), 0);
  assert.equal(dayIndex("2026-12-08", 90), 43);
});

test("문제 데이터: 90일치 이상, 중복 없음, 형식", () => {
  assert.ok(CHOSUNG_ITEMS.length >= 90);
  assert.ok(PROVERB_ITEMS.length >= 90);
  assert.equal(new Set(CHOSUNG_ITEMS.map((item) => item.word)).size, CHOSUNG_ITEMS.length);
  const plain = PROVERB_ITEMS.map((item) => item.text.replace(/[[\] ]/g, ""));
  assert.equal(new Set(plain).size, PROVERB_ITEMS.length);
  for (const { word, category } of CHOSUNG_ITEMS) {
    assert.match(word, /^[가-힣]{2,5}$/);
    assert.ok(category);
  }
  for (const { text, category } of PROVERB_ITEMS) {
    assert.match(text, /^[^[\]]*\[[가-힣]+( [가-힣]+)?\][^[\]]*$/, text);
    assert.ok(category, text);
  }
});

test("초성과 빈칸 문제 만들기", () => {
  assert.equal(initialsOf("떡볶이"), "ㄸㅂㅇ");
  const day = puzzlesFor(dateAt(10)); // 11번째 문제
  assert.equal(day.proverb.prompt, "천 리 길도 ○ ○○부터");
  assert.equal(day.proverb.answer, "한걸음");
  assert.equal(day.proverb.solution, "천 리 길도 한 걸음부터");
});

test("글자 판정과 시도로 치지 않는 입력", () => {
  assert.deepEqual(markGuess("무지개", "무개미"), ["hit", "near", "miss"]);
  assert.deepEqual(markGuess("가나", "가가"), ["hit", "miss"]);
  const { chosung } = puzzlesFor(FIRST_DATE); // 고슴도치
  assert.equal(guessError(chosung, [], "고슴도치"), null);
  assert.ok(guessError(chosung, [], "ㄱㅅㄷㅊ"));
  assert.ok(guessError(chosung, [], "고슴"));
  assert.ok(guessError(chosung, [], "다람쥐는"));
  assert.ok(guessError(chosung, ["고슴도치"], "고슴도치"));
});

test("진행 저장은 같은 날짜에만 되살리고, 결과 글에는 정답이 없다", () => {
  const { chosung } = puzzlesFor(FIRST_DATE);
  const raw = JSON.stringify({ date: FIRST_DATE, guesses: { chosung: ["가수대차", "고슴도치"], proverb: [1, "오는"] } });
  const progress = parseProgress(raw, FIRST_DATE);
  assert.deepEqual(progress.guesses, { chosung: ["가수대차", "고슴도치"], proverb: ["오는"] });
  assert.equal(statusOf(chosung, progress.guesses.chosung), "solved");
  assert.deepEqual(parseProgress(raw, dateAt(1)).guesses, { chosung: [], proverb: [] });
  assert.deepEqual(parseProgress("{", FIRST_DATE).guesses, { chosung: [], proverb: [] });

  const text = resultText(progress);
  assert.ok(text.includes("초성 2/5\n⬜⬜⬜⬜\n🟩🟩🟩🟩"), text);
  assert.ok(text.includes("속담 1/5\n🟩🟩"), text);
  assert.ok(!text.includes("고슴도치") && !text.includes("오는"));
});
