/** 일일 퀴즈(D14). 날짜로 문제를 고르고 답을 판정하는 순수 함수. */
import { CHOSUNG_ITEMS } from "../../content/quiz/chosung.ts";
import { PROVERB_ITEMS } from "../../content/quiz/proverbs.ts";

export const FIRST_DATE = "2027-01-24";
export const MAX_TRIES = 5;
export const KINDS = ["chosung", "proverb"] as const;
export type Kind = (typeof KINDS)[number];
export const KIND_LABELS: Record<Kind, string> = { chosung: "초성", proverb: "속담" };

export interface Puzzle {
  kind: Kind;
  /** 띄어쓰기를 뺀 정답 */
  answer: string;
  /** 화면에 보이는 문제 */
  prompt: string;
  category: string;
  /** 끝난 뒤 보여 줄 전체 답 */
  solution: string;
}

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";

/** 한글 음절의 첫소리. 음절이 아닌 글자는 그대로 둔다. */
export const initialsOf = (text: string) =>
  [...text]
    .map((char) => {
      const code = char.charCodeAt(0) - 0xac00;
      return code >= 0 && code < 11172 ? CHO[Math.floor(code / 588)] : char;
    })
    .join("");

export const normalizeAnswer = (value: string) => value.normalize("NFC").replace(/\s+/g, "");

/** 첫 문제일부터의 날 수를 문제 수로 나눈 나머지. 그 전 날짜와 데이터가 끝난 뒤에는 순환한다. */
export function dayIndex(date: string, length: number): number {
  const days = Math.round((Date.parse(date) - Date.parse(FIRST_DATE)) / 86_400_000);
  return ((days % length) + length) % length;
}

export function puzzlesFor(date: string): Record<Kind, Puzzle> {
  const word = CHOSUNG_ITEMS[dayIndex(date, CHOSUNG_ITEMS.length)];
  const proverb = PROVERB_ITEMS[dayIndex(date, PROVERB_ITEMS.length)];
  const blank = /\[(.+)\]/.exec(proverb.text)![1];
  return {
    chosung: {
      kind: "chosung",
      answer: word.word,
      prompt: initialsOf(word.word),
      category: word.category,
      solution: word.word,
    },
    proverb: {
      kind: "proverb",
      answer: normalizeAnswer(blank),
      prompt: proverb.text.replace(/\[.+\]/, blank.replace(/[^ ]/g, "○")),
      category: proverb.category,
      solution: proverb.text.replace(/[[\]]/g, ""),
    },
  };
}

/** 시도로 세지 않고 돌려보낼 이유. 받아들일 수 있으면 null. guess는 normalizeAnswer를 거친 값 */
export function guessError(puzzle: Puzzle, guesses: readonly string[], guess: string): string | null {
  if (!/^[가-힣]+$/.test(guess)) return "완성된 한글로 입력해 주세요.";
  if (guess.length !== puzzle.answer.length) return `${puzzle.answer.length}글자로 입력해 주세요.`;
  if (puzzle.kind === "chosung" && initialsOf(guess) !== puzzle.prompt) return `초성이 ${puzzle.prompt}인 말을 입력해 주세요.`;
  if (guesses.includes(guess)) return "이미 입력한 답이에요.";
  return null;
}

export type Mark = "hit" | "near" | "miss";
export const MARK_EMOJI: Record<Mark, string> = { hit: "🟩", near: "🟨", miss: "⬜" };

/** 글자별 판정: 자리까지 맞음, 다른 자리에 있음, 없음 */
export function markGuess(answer: string, guess: string): Mark[] {
  const goal = [...answer];
  const input = [...guess];
  const left = goal.filter((char, i) => input[i] !== char);
  return input.map((char, i) => {
    if (goal[i] === char) return "hit";
    const found = left.indexOf(char);
    if (found === -1) return "miss";
    left.splice(found, 1);
    return "near";
  });
}

export type Status = "playing" | "solved" | "failed";

export function statusOf(puzzle: Puzzle, guesses: readonly string[]): Status {
  if (guesses.includes(puzzle.answer)) return "solved";
  return guesses.length >= MAX_TRIES ? "failed" : "playing";
}

export interface Progress {
  date: string;
  guesses: Record<Kind, string[]>;
}

/** 저장해 둔 진행. 날짜가 다르거나 깨졌으면 빈 진행 */
export function parseProgress(raw: string, date: string): Progress {
  const empty: Progress = { date, guesses: { chosung: [], proverb: [] } };
  try {
    const data = JSON.parse(raw) as Partial<Progress> | null;
    if (data?.date !== date) return empty;
    const puzzles = puzzlesFor(date);
    for (const kind of KINDS) {
      const saved: unknown = data.guesses?.[kind];
      if (!Array.isArray(saved)) continue;
      empty.guesses[kind] = saved
        .filter((value): value is string => typeof value === "string" && value.length === puzzles[kind].answer.length)
        .slice(0, MAX_TRIES);
    }
    return empty;
  } catch {
    return empty;
  }
}

/** "3/5", 실패는 "X/5" */
export function scoreLabel(puzzle: Puzzle, guesses: readonly string[]): string {
  return `${statusOf(puzzle, guesses) === "solved" ? guesses.indexOf(puzzle.answer) + 1 : "X"}/${MAX_TRIES}`;
}

/** 공유용 글. 정답과 입력한 글자는 넣지 않는다. */
export function resultText({ date, guesses }: Progress): string {
  const puzzles = puzzlesFor(date);
  const blocks = KINDS.map((kind) => {
    const rows = guesses[kind].map((guess) => markGuess(puzzles[kind].answer, guess).map((m) => MARK_EMOJI[m]).join(""));
    return [`${KIND_LABELS[kind]} ${scoreLabel(puzzles[kind], guesses[kind])}`, ...rows].join("\n");
  });
  return [`딴짓오락실 일일 퀴즈 ${date}`, ...blocks].join("\n");
}
