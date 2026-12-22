/** 재미있는 판을 가려내는 기준. 씨앗을 고를 때와 테스트에서만 쓴다. */
import { randomFrom } from "./layout.ts";
import {
  type Cell,
  dangerNext,
  FACINGS,
  type Guard,
  isBlocked,
  MOVES,
  neighbor,
  periodOf,
  type Puzzle,
  seenAt,
  startOf,
  step,
  targetOf,
} from "./puzzle.ts";
import { solve } from "./solve.ts";

export interface Level {
  guards: number;
  /** 최단 걸음의 범위 */
  min: number;
  max: number;
  /** 부장님이 없을 때보다 적어도 몇 걸음 더 걸리는가 */
  detour: number;
  /** 가장 덜 기다리는 최단 길에서 가만히 있는 걸음의 한도 */
  waits: number;
  /** 눈앞만 보고 걷는 사람이 최단보다 평균 몇 걸음까지 더 걸려도 되는가 */
  slack: number;
}

/** 월요일부터. 평일은 갈수록 어렵고 토·일은 특근 판이다. */
export const LEVELS: readonly Level[] = [
  { guards: 1, min: 8, max: 11, detour: 1, waits: 1, slack: 7 },
  { guards: 1, min: 9, max: 12, detour: 2, waits: 1, slack: 8 },
  { guards: 2, min: 10, max: 13, detour: 2, waits: 1, slack: 9 },
  { guards: 2, min: 11, max: 14, detour: 2, waits: 1, slack: 10 },
  { guards: 2, min: 12, max: 16, detour: 3, waits: 2, slack: 11 },
  { guards: 3, min: 11, max: 15, detour: 2, waits: 2, slack: 11 },
  { guards: 3, min: 12, max: 17, detour: 3, waits: 2, slack: 12 },
];

/** 최단 길이 하나뿐이면 답답하고, 너무 많으면 고를 것이 없다. */
export const ROUTES = { min: 2, max: 12 };

const MAX_PERIOD = 24;

/** 책상에 막혀 아무도 못 가는 빈칸이 없는가 */
function isConnected({ tiles, start }: Puzzle): boolean {
  const reached = new Set([start]);
  for (const cell of reached) {
    for (const facing of FACINGS) {
      const next = neighbor(cell, facing);
      if (next !== null && !isBlocked(tiles, next)) reached.add(next);
    }
  }
  return reached.size === tiles.filter((_, cell) => !isBlocked(tiles, cell)).length;
}

/** 내 자리는 언제나 안전하다. 처음 온 사람이 첫 화면에서 쉬며 볼 수 있다. */
function isStartSafe(puzzle: Puzzle): boolean {
  for (let time = 0; time < periodOf(puzzle.guards); time++) if (seenAt(puzzle, time)[puzzle.start]) return false;
  return true;
}

const STROLLS = 60;
const PATIENCE = 60;

/** 목표까지 남은 칸 수. 책상만 피하고 시선은 생각하지 않는다. */
function distancesTo(puzzle: Puzzle, goal: Cell): Map<Cell, number> {
  const far = new Map([[goal, 0]]);
  for (const [cell, distance] of far) {
    for (const facing of FACINGS) {
      const next = targetOf(puzzle, cell, facing);
      if (next !== null && !far.has(next)) far.set(next, distance + 1);
    }
  }
  return far;
}

/**
 * 앞을 내다보지 않는 사람을 여러 번 걷게 한다. 빗금만 피하면서 주로 목표에 가까워지는 쪽으로 간다.
 * stuck은 못 나간 비율, perfect는 최단으로 나간 비율, extra는 최단보다 더 걸은 평균
 */
export function strollOut(puzzle: Puzzle, best: number): { stuck: number; perfect: number; extra: number } {
  const random = randomFrom(1);
  const toBag = distancesTo(puzzle, puzzle.bag);
  const toExit = distancesTo(puzzle, puzzle.exit);
  let out = 0;
  let perfect = 0;
  let total = 0;
  for (let i = 0; i < STROLLS; i++) {
    let state = startOf(puzzle);
    while (state.status === "playing" && state.steps < PATIENCE) {
      const danger = dangerNext(state);
      const far = state.hasBag ? toExit : toBag;
      const here = far.get(state.at) ?? 0;
      const options = MOVES.flatMap((move) => {
        const to = targetOf(puzzle, state.at, move);
        if (to === null || danger.has(to)) return [];
        const closer = here - (far.get(to) ?? 0);
        return [{ move, weight: move === "wait" ? 4 : closer > 0 ? 20 : 1.5 }];
      });
      if (options.length === 0) break;
      let left = random() * options.reduce((sum, { weight }) => sum + weight, 0);
      const chosen = options.find(({ weight }) => (left -= weight) <= 0) ?? options[0];
      state = step(state, chosen.move);
    }
    if (state.status !== "out") continue;
    out++;
    total += state.steps - best;
    if (state.steps === best) perfect++;
  }
  return { stuck: 1 - out / STROLLS, perfect: perfect / STROLLS, extra: out === 0 ? Infinity : total / out };
}

/** 재미의 조건. 하나라도 어기면 버린다. */
export function isGood(puzzle: Puzzle, level: Level): boolean {
  if (periodOf(puzzle.guards) > MAX_PERIOD) return false;
  const empty = solve({ ...puzzle, guards: [] }, level.max);
  if (!empty || empty.steps + level.detour > level.max) return false;
  if (!isStartSafe(puzzle) || !isConnected(puzzle)) return false;

  const best = solve(puzzle, level.max);
  if (!best || best.steps < level.min || best.steps - empty.steps < level.detour) return false;
  if (best.routes < ROUTES.min || best.routes > ROUTES.max || best.waits > level.waits) return false;

  // 화분이 없거나 누구 하나가 빠져도 최단이 그대로면 있으나 마나 한 판이다.
  const noPlants = { ...puzzle, tiles: puzzle.tiles.map((tile) => (tile === "plant" ? "floor" : tile)) };
  if (solve(noPlants, best.steps)) return false;
  const without = (guard: Guard) => ({ ...puzzle, guards: puzzle.guards.filter((other) => other !== guard) });
  if (puzzle.guards.length > 1 && !puzzle.guards.every((guard) => solve(without(guard), best.steps - 1))) return false;

  // 누구나 나갈 수는 있어야 하고, 아무나 최단으로 나가면 줄이는 재미가 없다.
  const walk = strollOut(puzzle, best.steps);
  return walk.stuck <= 0.2 && walk.perfect <= 0.25 && walk.extra <= level.slack;
}
