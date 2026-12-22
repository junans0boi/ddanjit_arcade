/** 칼퇴 판의 모양과 규칙. 화면의 빗금과 들킴 판정은 모두 여기 isSeenNext 하나에서 나온다. */

export const COLS = 6;
export const ROWS = 8;
export const CELLS = COLS * ROWS;

/** 칸 번호. 왼쪽 위가 0이고 오른쪽으로, 다음 줄로 이어진다. */
export type Cell = number;
export type Facing = "up" | "right" | "down" | "left";
export type Move = Facing | "wait";
/** 책상과 칸막이는 길과 시선을 막는다. 화분 칸에는 들어갈 수 있고, 거기 있으면 보이지 않는다. */
export type Tile = "floor" | "desk" | "partition" | "plant";

/** 한 걸음마다 다음 자리로 간다. 끝나면 처음으로 돌아간다. */
export interface Guard {
  beats: readonly { at: Cell; facing: Facing }[];
}

export interface Puzzle {
  tiles: readonly Tile[];
  start: Cell;
  bag: Cell;
  exit: Cell;
  guards: readonly Guard[];
}

export interface State {
  puzzle: Puzzle;
  at: Cell;
  steps: number;
  hasBag: boolean;
  status: "playing" | "caught" | "out";
}

export const FACINGS: readonly Facing[] = ["up", "right", "down", "left"];
export const MOVES: readonly Move[] = [...FACINGS, "wait"];

export const columnOf = (cell: Cell): number => cell % COLS;
export const rowOf = (cell: Cell): number => Math.floor(cell / COLS);

const NEIGHBOR: Record<Move, readonly (Cell | null)[]> = (() => {
  const table = (dx: number, dy: number) =>
    Array.from({ length: CELLS }, (_, cell) => {
      const x = columnOf(cell) + dx;
      const y = rowOf(cell) + dy;
      return x < 0 || y < 0 || x >= COLS || y >= ROWS ? null : y * COLS + x;
    });
  return { up: table(0, -1), right: table(1, 0), down: table(0, 1), left: table(-1, 0), wait: table(0, 0) };
})();

/** 판 밖이면 null */
export const neighbor = (cell: Cell, move: Move): Cell | null => NEIGHBOR[move][cell];

export const isBlocked = (tiles: readonly Tile[], cell: Cell): boolean =>
  tiles[cell] === "desk" || tiles[cell] === "partition";

/** 그 방향으로 갈 수 있으면 갈 칸, 막혔으면 null */
export function targetOf(puzzle: Puzzle, from: Cell, move: Move): Cell | null {
  const to = neighbor(from, move);
  return to === null || isBlocked(puzzle.tiles, to) ? null : to;
}

export const beatAt = (guard: Guard, time: number) => guard.beats[time % guard.beats.length];

const greatest = (a: number, b: number): number => (b === 0 ? a : greatest(b, a % b));

/** 모두가 처음 자리와 방향으로 돌아오는 데 걸리는 걸음 수 */
export const periodOf = (guards: readonly Guard[]): number =>
  guards.reduce((all, { beats }) => (all * beats.length) / greatest(all, beats.length), 1);

/** 그 순간 보이는 칸. 서 있는 자리도 들어간다. */
export function seenAt(puzzle: Pick<Puzzle, "tiles" | "guards">, time: number): boolean[] {
  const seen = new Array<boolean>(CELLS).fill(false);
  for (const guard of puzzle.guards) {
    const { at, facing } = beatAt(guard, time);
    seen[at] = true;
    for (let cell = neighbor(at, facing); cell !== null && !isBlocked(puzzle.tiles, cell); ) {
      if (puzzle.tiles[cell] !== "plant") seen[cell] = true;
      cell = neighbor(cell, facing);
    }
  }
  return seen;
}

/** time에 from에서 to로 가면 들키는가. seen은 seenAt(puzzle, time + 1) */
export const isSeenNext = (
  puzzle: Pick<Puzzle, "guards">,
  seen: readonly boolean[],
  time: number,
  from: Cell,
  to: Cell,
): boolean =>
  seen[to] ||
  // 서로 자리를 맞바꾸면 마주친다.
  (from !== to && puzzle.guards.some((guard) => beatAt(guard, time).at === to && beatAt(guard, time + 1).at === from));

/** 다음 순간 들키는 칸. 화면의 빗금이다. */
export function dangerNext({ puzzle, at, steps }: State): ReadonlySet<Cell> {
  const seen = seenAt(puzzle, steps + 1);
  const cells = new Set<Cell>();
  for (let cell = 0; cell < CELLS; cell++) if (isSeenNext(puzzle, seen, steps, at, cell)) cells.add(cell);
  return cells;
}

/** 들킨 상태에서 누가 봤는가. guards의 번호 */
export function catcherOf({ puzzle, at, steps }: State): number {
  const saw = puzzle.guards.findIndex((guard) => seenAt({ tiles: puzzle.tiles, guards: [guard] }, steps)[at]);
  // 본 사람이 없으면 자리를 맞바꾼 것이다.
  return saw >= 0 ? saw : puzzle.guards.findIndex((guard) => beatAt(guard, steps - 1).at === at);
}

export const startOf = (puzzle: Puzzle): State => ({
  puzzle,
  at: puzzle.start,
  steps: 0,
  hasBag: false,
  status: "playing",
});

/** 한 걸음. 갈 수 없는 칸이거나 이미 끝난 판이면 받은 상태를 그대로 돌려준다. */
export function step(state: State, move: Move): State {
  const { puzzle } = state;
  const at = targetOf(puzzle, state.at, move);
  if (state.status !== "playing" || at === null) return state;
  const hasBag = state.hasBag || at === puzzle.bag;
  const caught = dangerNext(state).has(at);
  return {
    puzzle,
    at,
    steps: state.steps + 1,
    hasBag,
    status: caught ? "caught" : hasBag && at === puzzle.exit ? "out" : "playing",
  };
}
