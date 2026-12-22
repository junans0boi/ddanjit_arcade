import { CELLS, isSeenNext, type Move, MOVES, periodOf, type Puzzle, seenAt, type State, startOf, targetOf } from "./puzzle.ts";

export interface Solution {
  /** 최단 걸음 */
  steps: number;
  /** 최단으로 나가는 길의 수 */
  routes: number;
  /** 최단 길 가운데 가만히 있는 걸음이 가장 적은 길에서 그 수 */
  waits: number;
  /** 가만히 있는 걸음이 가장 적은 최단 길 */
  moves: Move[];
}

/** 한 걸음째 자리들. 가방이 없으면 칸 번호, 있으면 칸 번호 + CELLS */
interface Layer {
  routes: Float64Array;
  waits: Uint16Array;
  from: Uint8Array;
  move: Uint8Array;
}

const SPOTS = CELLS * 2;
const newLayer = (): Layer => ({
  routes: new Float64Array(SPOTS),
  waits: new Uint16Array(SPOTS),
  from: new Uint8Array(SPOTS),
  move: new Uint8Array(SPOTS),
});

/**
 * 너비 우선 탐색. 모든 동작이 한 걸음이라 한 겹의 자리는 모두 같은 시각에 있다.
 * maxSteps 안에 나갈 수 없으면 null
 */
export function solve(puzzle: Puzzle, maxSteps = Infinity, state: State = startOf(puzzle)): Solution | null {
  const period = periodOf(puzzle.guards);
  const seen = Array.from({ length: period }, (_, time) => seenAt(puzzle, time));
  const visited = new Uint8Array(SPOTS * period);
  const goal = puzzle.exit + CELLS;

  const first = newLayer();
  first.routes[state.at + (state.hasBag ? CELLS : 0)] = 1;
  const layers = [first];

  for (let steps = 0; steps < maxSteps; steps++) {
    const now = layers[steps];
    const next = newLayer();
    const time = state.steps + steps;
    const phase = (time + 1) % period;
    let any = false;
    for (let spot = 0; spot < SPOTS; spot++) {
      if (now.routes[spot] === 0) continue;
      const at = spot % CELLS;
      for (let m = 0; m < MOVES.length; m++) {
        const to = targetOf(puzzle, at, MOVES[m]);
        if (to === null || isSeenNext(puzzle, seen[phase], time, at, to)) continue;
        const landed = spot >= CELLS || to === puzzle.bag ? to + CELLS : to;
        if (visited[phase * SPOTS + landed]) continue;
        const waits = now.waits[spot] + (MOVES[m] === "wait" ? 1 : 0);
        if (next.routes[landed] === 0 || waits < next.waits[landed]) {
          next.waits[landed] = waits;
          next.from[landed] = spot;
          next.move[landed] = m;
        }
        next.routes[landed] += now.routes[spot];
        any = true;
      }
    }
    if (!any) return null;
    layers.push(next);
    if (next.routes[goal] > 0) {
      const moves: Move[] = [];
      for (let i = layers.length - 1, spot = goal; i > 0; i--) {
        moves.push(MOVES[layers[i].move[spot]]);
        spot = layers[i].from[spot];
      }
      return { steps: steps + 1, routes: next.routes[goal], waits: next.waits[goal], moves: moves.reverse() };
    }
    for (let spot = 0; spot < SPOTS; spot++) if (next.routes[spot] > 0) visited[phase * SPOTS + spot] = 1;
  }
  return null;
}
