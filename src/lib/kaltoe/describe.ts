/** 화면을 보지 않고도 판을 풀 수 있게 글로 옮긴다. */
import {
  beatAt,
  type Cell,
  columnOf,
  dangerNext,
  FACINGS,
  type Facing,
  type Move,
  neighbor,
  rowOf,
  type State,
  targetOf,
} from "./puzzle.ts";

export const FACING_NAMES: Record<Facing, string> = { up: "위", right: "오른쪽", down: "아래", left: "왼쪽" };
export const GUARD_NAMES = ["부장님", "차장님", "이사님"] as const;

const place = (cell: Cell) => `${rowOf(cell) + 1}줄 ${columnOf(cell) + 1}칸`;

/** "위로 2, 왼쪽으로 1" */
function away(from: Cell, to: Cell): string {
  const dy = rowOf(to) - rowOf(from);
  const dx = columnOf(to) - columnOf(from);
  const parts = [
    dy !== 0 && `${dy < 0 ? "위로" : "아래로"} ${Math.abs(dy)}`,
    dx !== 0 && `${dx < 0 ? "왼쪽으로" : "오른쪽으로"} ${Math.abs(dx)}`,
  ].filter(Boolean);
  return parts.join(", ") || "바로 여기";
}

/** 그쪽으로 한 걸음 가면 어떻게 되는가 */
export function describeMove(state: State, move: Move, danger: ReadonlySet<Cell> = dangerNext(state)): string {
  const { puzzle, at } = state;
  const name = move === "wait" ? "가만히" : FACING_NAMES[move];
  const to = targetOf(puzzle, at, move);
  if (to === null) {
    const blocked = neighbor(at, move);
    return `${name}, ${blocked === null ? "벽" : puzzle.tiles[blocked] === "desk" ? "책상" : "칸막이"}`;
  }
  const what =
    to === puzzle.bag && !state.hasBag
      ? ", 가방"
      : to === puzzle.exit
        ? ", 문"
        : puzzle.tiles[to] === "plant"
          ? ", 화분"
          : "";
  return `${name}${what}, ${danger.has(to) ? "들켜요" : "안전해요"}`;
}

/** 한 걸음마다 읽어 주는 글 */
export function describe(state: State): string {
  const { puzzle, at, steps, hasBag } = state;
  const danger = dangerNext(state);
  const guards = puzzle.guards.map((guard, i) => {
    const facing = beatAt(guard, steps + 1).facing;
    return `${GUARD_NAMES[i]}은 ${away(at, beatAt(guard, steps).at)}, 다음에 ${FACING_NAMES[facing]}을 봐요.`.replace(
      /(위|아래)을 봐요/,
      "$1를 봐요",
    );
  });
  return [
    `${steps}걸음. 지금 ${place(at)}.`,
    hasBag ? `문은 ${away(at, puzzle.exit)}.` : `가방은 ${away(at, puzzle.bag)}. 문은 ${away(at, puzzle.exit)}.`,
    ...guards,
    `${[...FACINGS, "wait" as const].map((move) => describeMove(state, move, danger)).join(". ")}.`,
  ].join(" ");
}
