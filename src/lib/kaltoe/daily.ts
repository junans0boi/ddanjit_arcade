import { addDays, daysBetween, weekdayOf } from "../time.ts";
import { layOut } from "./layout.ts";
import type { Move, Puzzle } from "./puzzle.ts";
import { SEEDS } from "./seeds.ts";
import { solve } from "./solve.ts";

/** 1호가 나온 날 */
export const FIRST_DATE = "2026-12-26";
/** 씨앗 표의 첫 주 월요일 */
const FIRST_MONDAY = "2026-12-21";

export interface Daily {
  date: string;
  /** 1호부터. 1호보다 앞선 날은 0 이하이고 화면에서는 "연습 판"이라 부른다. */
  no: number;
  puzzle: Puzzle;
  /** 최단 걸음과 그 길 */
  best: number;
  bestMoves: readonly Move[];
}

export const numberOf = (date: string): number => daysBetween(FIRST_DATE, date) + 1;
export const dateOf = (no: number): string => addDays(FIRST_DATE, no - 1);

const cache = new Map<string, Daily>();

/** 그날의 판. 날짜만으로 정해지고, 표가 끝나면(3년) 처음 판부터 다시 나온다. */
export function puzzleFor(date: string): Daily {
  const cached = cache.get(date);
  if (cached) return cached;
  const { guards, seeds } = SEEDS[weekdayOf(date)];
  const week = Math.floor(daysBetween(FIRST_MONDAY, date) / 7);
  const seed = seeds[((week % seeds.length) + seeds.length) % seeds.length];
  const puzzle = layOut(seed, guards);
  const solution = puzzle && solve(puzzle);
  if (!puzzle || !solution) throw new Error(`broken kaltoe seed: ${seed}`);
  const daily = { date, no: numberOf(date), puzzle, best: solution.steps, bestMoves: solution.moves };
  cache.set(date, daily);
  return daily;
}

/** 고를 수 있는 지난 판의 날짜. 어제부터 7일, 1호보다 앞으로는 가지 않는다. */
export const pastDates = (today: string): string[] =>
  Array.from({ length: 7 }, (_, i) => addDays(today, -1 - i)).filter((date) => numberOf(date) >= 1);
