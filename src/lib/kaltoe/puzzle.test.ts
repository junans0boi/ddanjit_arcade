import assert from "node:assert/strict";
import { test } from "vitest";
import { catcherOf, COLS, dangerNext, type Facing, MOVES, type Puzzle, startOf, type State, step, type Tile } from "./puzzle.ts";
import { solve } from "./solve.ts";

const TILES: Record<string, Tile> = { "#": "desk", "|": "partition", P: "plant" };

/** 위에서부터 그린 판. 모자란 줄은 빈 바닥 */
function draw(rows: string[], guards: [x: number, y: number, facing: Facing][][] = []): Puzzle {
  const map = [...rows, ...Array(8 - rows.length).fill("......")].join("");
  const find = (mark: string, otherwise: number) => (map.includes(mark) ? map.indexOf(mark) : otherwise);
  return {
    tiles: [...map].map((mark) => TILES[mark] ?? "floor"),
    start: find("S", 47),
    bag: find("B", 46),
    exit: find("E", 45),
    guards: guards.map((beats) => ({ beats: beats.map(([x, y, facing]) => ({ at: y * COLS + x, facing })) })),
  };
}
const walk = (state: State, ...moves: Parameters<typeof step>[1][]) => moves.reduce(step, state);
const cells = (state: State) => [...dangerNext(state)].sort((a, b) => a - b);

test("한 칸씩 움직이고 가만히 있는 것도 한 걸음이다. 막힌 칸으로는 못 간다", () => {
  const start = startOf(draw(["S#....", "|....."]));
  assert.equal(step(start, "up"), start);
  assert.equal(step(start, "left"), start);
  assert.equal(step(start, "right"), start);
  assert.equal(step(start, "down"), start);
  const waited = step(start, "wait");
  assert.deepEqual([waited.at, waited.steps], [0, 1]);
});

test("가방을 챙겨야 문으로 나간다", () => {
  const start = startOf(draw(["BSE..."]));
  assert.equal(walk(start, "right").status, "playing");
  const out = walk(start, "left", "right", "right");
  assert.deepEqual([out.status, out.steps, out.hasBag], ["out", 3, true]);
  assert.equal(step(out, "left"), out);
});

test("시선은 책상과 칸막이에서 멈추고, 화분 칸만 비워 두고 지나간다", () => {
  const looking = (row: string) => cells(startOf(draw([row], [[[0, 0, "right"]]])));
  assert.deepEqual(looking("......"), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(looking("..#..."), [0, 1]);
  assert.deepEqual(looking("..|..."), [0, 1]);
  assert.deepEqual(looking("..P..."), [0, 1, 3, 4, 5]);
});

test("빗금은 다음 순간의 시선이고, 그 칸에 가면 들킨다", () => {
  const start = startOf(
    draw(["......", "..S..."], [[[0, 0, "right"], [0, 0, "down"]]]),
  );
  assert.deepEqual(cells(start), [0, 6, 12, 18, 24, 30, 36, 42]);
  assert.equal(walk(start, "up").status, "playing");
  assert.equal(walk(start, "wait", "up").status, "caught");
});

test("맞바꾸면 들키고, 지나간 뒤를 따라가는 것은 괜찮다", () => {
  const swap = startOf(draw(["S....."], [[[1, 0, "up"], [0, 0, "up"]]]));
  assert.ok(dangerNext(swap).has(1));
  const met = step(swap, "right");
  assert.deepEqual([met.status, catcherOf(met)], ["caught", 0]);
  const follow = startOf(draw(["S....."], [[[1, 0, "right"], [2, 0, "right"]]]));
  assert.ok(!dangerNext(follow).has(1));
  assert.equal(step(follow, "right").status, "playing");
});

test("누가 봤는지 안다", () => {
  const start = startOf(draw(["......", "S....."], [[[5, 5, "up"]], [[5, 1, "left"]]]));
  assert.equal(catcherOf(step(start, "wait")), 1);
});

test("풀이는 규칙대로 밟으면 그 걸음 수에 나간다", () => {
  const puzzle = draw(["..E...", "......", "B#.#..", "..S..."], [[[5, 1, "left"], [5, 1, "up"], [5, 1, "up"]]]);
  const solution = solve(puzzle);
  assert.ok(solution);
  const end = walk(startOf(puzzle), ...solution.moves);
  assert.deepEqual([end.status, end.steps], ["out", solution.steps]);
  assert.equal(solve(puzzle, solution.steps - 1), null);
  assert.equal(solve(draw(["E|....", "||....", "..S..."])), null);
});

// 길을 줄이지 않고 다 펼쳐서 느리다. 다른 테스트와 함께 돌아도 넘기지 않게 넉넉히 둔다.
test("풀이는 모든 길을 다 가 본 것과 같다", { timeout: 30_000 }, () => {
  const puzzle = draw(["E.B...", ".#....", "S....."], [[[5, 0, "left"], [5, 0, "down"], [5, 0, "down"]]]);
  let layer = [startOf(puzzle)];
  let steps = 0;
  while (!layer.some((state) => state.status === "out")) {
    layer = layer.flatMap((state) =>
      MOVES.map((move) => step(state, move)).filter((next) => next !== state && next.status !== "caught"),
    );
    steps++;
  }
  const solution = solve(puzzle);
  assert.equal(solution?.steps, steps);
  assert.equal(solution?.routes, layer.filter((state) => state.status === "out").length);
});
