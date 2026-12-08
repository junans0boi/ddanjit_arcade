import { keysOf } from "./hangul.ts";

export type CharState = "correct" | "wrong" | "pending" | "untyped";

/**
 * 입력 중인 화면에서 문장의 글자별 상태.
 * 마지막 글자는 아직 조합 중일 수 있으므로, 누른 순서가 목표의 앞부분과 같으면 오타가 아니다.
 * 받침이 다음 글자의 첫소리로 넘어가기 전("하나"를 치는 중의 "한")까지 본다.
 */
export function charStates(target: string, typed: string): CharState[] {
  const goal = [...target.normalize("NFC")];
  const input = [...typed.normalize("NFC")];
  return goal.map((char, i) => {
    if (i >= input.length) return "untyped";
    if (input[i] === char) return "correct";
    if (i < input.length - 1) return "wrong";
    const expected = keysOf(char + (goal[i + 1] ?? ""));
    return keysOf(input[i]).every((key, k) => key === expected[k]) ? "pending" : "wrong";
  });
}

export interface Attempt {
  target: string;
  typed: string;
  /** 첫 글자부터 제출까지 걸린 시간 */
  ms: number;
}

export interface Score {
  /** 분당 타수. 맞게 친 글자의 자모만 센다. */
  cpm: number;
  /** 정확도(%). 버림이라 다 맞아야 100 */
  accuracy: number;
}

export function scoreAttempts(attempts: readonly Attempt[]): Score {
  let strokes = 0;
  let correct = 0;
  let total = 0;
  let ms = 0;
  for (const attempt of attempts) {
    const goal = [...attempt.target.normalize("NFC")];
    const input = [...attempt.typed.normalize("NFC")];
    goal.forEach((char, i) => {
      if (input[i] !== char) return;
      correct += 1;
      strokes += keysOf(char).length;
    });
    total += Math.max(goal.length, input.length);
    ms += attempt.ms;
  }
  if (total === 0) return { cpm: 0, accuracy: 0 };
  return {
    cpm: Math.round(strokes / (Math.max(ms, 1000) / 60_000)),
    accuracy: Math.floor((correct * 100) / total),
  };
}

/** 이만큼은 쳐야 문장을 넘길 수 있다. */
export const canSubmit = (target: string, typed: string) => [...typed].length >= Math.ceil([...target].length * 0.8);

/** 한 번에 여러 글자가 들어오면 붙여넣기나 자동 입력으로 본다. */
export const isBulkInsert = (before: string, after: string) => after.length - before.length > 4;

export const ROUND_SIZE = 5;

/** 겹치지 않게 count개를 뽑는다. */
export function pickRound<T>(pool: readonly T[], count: number = ROUND_SIZE, random: () => number = Math.random): T[] {
  const rest = [...pool];
  return Array.from({ length: Math.min(count, rest.length) }, () => rest.splice(Math.floor(random() * rest.length), 1)[0]);
}
