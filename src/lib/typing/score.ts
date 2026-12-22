import { keysOf } from "./hangul.ts";

export type CharState = "correct" | "wrong" | "pending" | "untyped";

/** 천지인 자판이 모음을 만드는 동안 잠깐 보이는 가운뎃점 */
const VOWEL_DOTS = /[ㆍᆞᆢ·‥]+$/;
const HANGUL = /[ㄱ-ㅣ가-힣]/;

const charsOf = (text: string) => [...text.normalize("NFC")];

/**
 * 입력 중인 화면에서 문장의 글자별 상태.
 * 마지막 한글은 자판에 따라 어떤 모습이든 거칠 수 있어(천지인은 "ㅇ" → "ㅁ") 다음 글자로 넘어갈 때까지 틀렸다고 하지 않는다.
 */
export function charStates(target: string, typed: string): CharState[] {
  const input = charsOf(typed.replace(VOWEL_DOTS, ""));
  return charsOf(target).map((char, i) => {
    if (i >= input.length) return "untyped";
    if (input[i] === char) return "correct";
    return i === input.length - 1 && HANGUL.test(input[i]) ? "pending" : "wrong";
  });
}

export const isComplete = (target: string, typed: string) => target.normalize("NFC") === typed.normalize("NFC");

export interface Attempt {
  target: string;
  typed: string;
  /** 첫 글자부터 제출까지 걸린 시간(멈춘 시간 제외) */
  ms: number;
}

export interface Score {
  /** 분당 타수. 맞게 친 글자의 자모만 센다. */
  cpm: number;
  /** 정확도(%). 버림이라 다 맞아야 100 */
  accuracy: number;
}

/** 두 글을 가장 적게 고쳐 맞췄을 때의 고친 횟수와, 그대로 맞은 글자의 타수 */
function compare(goal: string[], input: string[]): { edits: number; strokes: number } {
  type Cell = { edits: number; strokes: number };
  const better = (a: Cell, b: Cell) => (b.edits < a.edits || (b.edits === a.edits && b.strokes > a.strokes) ? b : a);
  let row: Cell[] = Array.from({ length: input.length + 1 }, (_, j) => ({ edits: j, strokes: 0 }));
  goal.forEach((char, i) => {
    const keys = keysOf(char).length;
    const next: Cell[] = [{ edits: i + 1, strokes: 0 }];
    input.forEach((typed, j) => {
      const same = typed === char;
      const diagonal = { edits: row[j].edits + (same ? 0 : 1), strokes: row[j].strokes + (same ? keys : 0) };
      const missed = { ...row[j + 1], edits: row[j + 1].edits + 1 };
      const extra = { ...next[j], edits: next[j].edits + 1 };
      next.push(better(better(diagonal, missed), extra));
    });
    row = next;
  });
  return row[input.length];
}

export function scoreAttempts(attempts: readonly Attempt[]): Score {
  let strokes = 0;
  let edits = 0;
  let total = 0;
  let ms = 0;
  for (const attempt of attempts) {
    const goal = charsOf(attempt.target);
    const input = charsOf(attempt.typed);
    const result = compare(goal, input);
    strokes += result.strokes;
    edits += result.edits;
    total += Math.max(goal.length, input.length);
    ms += attempt.ms;
  }
  if (total === 0) return { cpm: 0, accuracy: 0 };
  return {
    cpm: Math.round(strokes / (Math.max(ms, 1000) / 60_000)),
    accuracy: Math.floor(((total - edits) * 100) / total),
  };
}

export const MIN_ACCURACY = 80;
/** 1초에 25타. 사람이 문장 세 개를 이어서 칠 수 있는 속도를 넉넉히 넘긴 값이다. */
export const MAX_CPM = 1500;

export type Verdict = "ok" | "sloppy" | "tooFast";

/** ok가 아니면 기록으로 남기지 않는다. */
export function judge({ cpm, accuracy }: Score): Verdict {
  if (accuracy < MIN_ACCURACY) return "sloppy";
  return cpm > MAX_CPM ? "tooFast" : "ok";
}

/** 이만큼은 쳐야 문장을 넘길 수 있다. */
export const canSubmit = (target: string, typed: string) => charsOf(typed).length >= Math.ceil(charsOf(target).length * 0.8);

const BLOCKED_TYPES = ["insertFromPaste", "insertFromDrop", "insertFromYank", "insertReplacementText"];

/** 붙여넣기나 자동 입력인가. 한 번에 다섯 글자 넘게 늘어도 직접 친 것으로 보지 않는다. */
export const isBlockedInput = (inputType: string | undefined, before: string, after: string) =>
  BLOCKED_TYPES.includes(inputType ?? "") || charsOf(after).length - charsOf(before).length > 4;

export const ROUND_SIZE = 3;

/** 문장 번호를 겹치지 않게 뽑는다. 남은 것이 모자라지 않으면 최근에 나온 번호는 뺀다. */
export function pickRound(size: number, recent: readonly number[], random: () => number = Math.random): number[] {
  const all = Array.from({ length: size }, (_, i) => i);
  const fresh = all.filter((i) => !recent.includes(i));
  const rest = fresh.length >= ROUND_SIZE ? fresh : all;
  return Array.from({ length: ROUND_SIZE }, () => rest.splice(Math.floor(random() * rest.length), 1)[0]);
}

export const RECENT_LIMIT = 90;

export const remember = (recent: readonly number[], round: readonly number[], limit: number = RECENT_LIMIT): number[] =>
  [...recent, ...round].slice(-limit);

export const parseRecent = (data: unknown): number[] | null =>
  Array.isArray(data) ? data.filter((value) => Number.isInteger(value)).slice(-RECENT_LIMIT) : null;
