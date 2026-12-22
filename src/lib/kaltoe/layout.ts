import { type Cell, CELLS, COLS, FACINGS, type Facing, type Guard, neighbor, type Puzzle, ROWS, type Tile } from "./puzzle.ts";

/** mulberry32. 정수 연산만 써서 어느 기기에서나 같은 값이 나온다. */
export function randomFrom(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const opposite = (facing: Facing): Facing => FACINGS[(FACINGS.indexOf(facing) + 2) % 4];

/**
 * 씨앗 하나로 책상·화분·사람을 놓는다. 놓을 수 없으면 null
 * 재미는 따지지 않는다. 쓸 만한 씨앗은 pick-seeds.ts가 미리 골라 seeds.ts에 적어 둔다.
 * 여기를 고치면 이미 공유된 날의 판이 바뀐다.
 */
export function layOut(seed: number, guardCount: number): Puzzle | null {
  const random = randomFrom(seed);
  const pick = (n: number) => Math.floor(random() * n);
  const tiles = new Array<Tile>(CELLS).fill("floor");
  const start = (ROWS - 1) * COLS + pick(COLS);
  const exit = pick(COLS);

  // 책상은 옆으로, 칸막이는 아래로 두 칸씩. 맨 윗줄과 맨 아랫줄은 비운다.
  for (let i = 4 + pick(3); i > 0; i--) {
    const cell = (1 + pick(ROWS - 2)) * COLS + pick(COLS - 1);
    if (random() < 0.6) tiles[cell] = tiles[cell + 1] = "desk";
    else {
      tiles[cell] = "partition";
      if (cell + COLS < CELLS - COLS) tiles[cell + COLS] = "partition";
    }
  }
  const middle = () => COLS + pick(CELLS - 2 * COLS);
  for (let i = 0; i < 2; i++) {
    const cell = middle();
    if (tiles[cell] === "floor") tiles[cell] = "plant";
  }

  /** 가방과 부장님들의 길은 서로 겹치지 않는다. */
  const taken = new Set<Cell>([start, exit]);
  const isFree = (cell: Cell) => tiles[cell] === "floor" && !taken.has(cell);
  const free = () => {
    for (let i = 0; i < 50; i++) {
      const cell = middle();
      if (isFree(cell)) return cell;
    }
    return null;
  };
  const bag = free();
  if (bag === null) return null;
  taken.add(bag);

  const guards: Guard[] = [];
  for (let i = 0; i < guardCount; i++) {
    const post = free();
    if (post === null) return null;
    const facing = FACINGS[pick(4)];
    if (random() < 0.6) {
      const path: Cell[] = [post];
      while (path.length < 4) {
        const next = neighbor(path[path.length - 1], facing);
        if (next === null || !isFree(next)) break;
        path.push(next);
      }
      if (path.length < 3) return null;
      path.forEach((cell) => taken.add(cell));
      // 끝에서 한 박자 돌아선다.
      guards.push({
        beats: [
          ...path.map((at) => ({ at, facing })),
          ...[...path].reverse().map((at) => ({ at, facing: opposite(facing) })),
        ],
      });
    } else {
      taken.add(post);
      const turn = random() < 0.5 ? 1 : 3;
      const first = FACINGS.indexOf(facing);
      guards.push({ beats: [0, 1, 2, 3].map((n) => ({ at: post, facing: FACINGS[(first + n * turn) % 4] })) });
    }
  }
  return { tiles, start, bag, exit, guards };
}
