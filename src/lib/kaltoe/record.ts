/** 이 브라우저에 남기는 진행과 기록. 걸음을 그대로 적어 두고 다시 밟아 판을 되살린다. */
import { isDate } from "../time.ts";
import { type Move, type Puzzle, type State, startOf, step } from "./puzzle.ts";

export const KALTOE_KEY = "ddanjit:kaltoe";

export interface Score {
  steps: number;
  caught: number;
}

export interface DayRecord {
  /** 이번 시도에서 지금까지의 걸음. 한 글자가 한 걸음 */
  moves: string;
  /** 이번 시도에서 들킨 횟수 */
  caught: number;
  /** 한 번이라도 움직였는가 */
  started: boolean;
  /** 이 판에서 가장 잘한 기록. 아직 못 나갔으면 null */
  best: Score | null;
}

export interface KaltoeStore {
  days: Record<string, DayRecord>;
  /** 첫 안내를 끝냈거나 건너뛰었는가 */
  guided: boolean;
}

export const EMPTY_STORE: KaltoeStore = { days: {}, guided: false };
export const EMPTY_DAY: DayRecord = { moves: "", caught: 0, started: false, best: null };

const KEEP_DAYS = 30;
const MAX_MOVES = 999;
const LETTERS: Record<Move, string> = { up: "u", right: "r", down: "d", left: "l", wait: "w" };
const MOVE_OF = new Map(Object.entries(LETTERS).map(([move, letter]) => [letter, move as Move]));

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parseDay(data: unknown): DayRecord | null {
  if (!isObject(data)) return null;
  const { moves, caught, started, best } = data;
  if (typeof moves !== "string" || moves.length > MAX_MOVES || !/^[urdlw]*$/.test(moves) || !isCount(caught)) return null;
  return {
    moves,
    caught,
    started: started === true,
    best: isObject(best) && isCount(best.steps) && isCount(best.caught) ? { steps: best.steps, caught: best.caught } : null,
  };
}

export function parseStore(data: unknown): KaltoeStore | null {
  if (!isObject(data)) return null;
  const days: Record<string, DayRecord> = {};
  for (const [date, value] of Object.entries(isObject(data.days) ? data.days : {})) {
    const day = isDate(date) ? parseDay(value) : null;
    if (day) days[date] = day;
  }
  return { days, guided: data.guided === true };
}

/** 최근에 나온 판부터 30개만 남긴다. */
export function withDay(store: KaltoeStore, date: string, day: DayRecord): KaltoeStore {
  const days = Object.entries({ ...store.days, [date]: day }).sort(([a], [b]) => (a < b ? 1 : -1));
  // 도전 링크로 연 오래된 판도 하는 동안은 남아야 한다.
  return { ...store, days: Object.fromEntries(days.filter(([key], i) => i < KEEP_DAYS || key === date)) };
}

/** 적어 둔 걸음을 다시 밟는다. 판과 맞지 않으면 처음 상태 */
export function replay(puzzle: Puzzle, moves: string): State {
  let state = startOf(puzzle);
  for (const letter of moves) {
    const next = step(state, MOVE_OF.get(letter) ?? "wait");
    if (next === state || next.status === "caught") return startOf(puzzle);
    state = next;
  }
  return state;
}

export const isBetter = (score: Score, than: Score | null): boolean =>
  than === null || score.steps < than.steps || (score.steps === than.steps && score.caught < than.caught);

/** 한 걸음 뒤의 기록. 움직이지 못했으면 day를 그대로 돌려준다. */
export function advance(puzzle: Puzzle, day: DayRecord, move: Move): { day: DayRecord; state: State } {
  const before = replay(puzzle, day.moves);
  const state = step(before, move);
  if (state === before || day.moves.length >= MAX_MOVES) return { day, state: before };
  if (state.status === "caught") return { day: { ...day, moves: "", caught: day.caught + 1, started: true }, state };
  const score = { steps: state.steps, caught: day.caught };
  return {
    day: {
      ...day,
      moves: day.moves + LETTERS[move],
      started: true,
      best: state.status === "out" && isBetter(score, day.best) ? score : day.best,
    },
    state,
  };
}

export const undo = (day: DayRecord): DayRecord => ({ ...day, moves: day.moves.slice(0, -1) });
/** 다시 도전. 가장 잘한 기록은 남긴다. */
export const retry = (day: DayRecord): DayRecord => ({ ...day, moves: "", caught: 0 });
