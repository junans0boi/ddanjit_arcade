import assert from "node:assert/strict";
import { test } from "vitest";
import { puzzleFor } from "./daily.ts";
import { advance, EMPTY_DAY, EMPTY_STORE, parseStore, replay, retry, undo, withDay } from "./record.ts";
import type { DayRecord } from "./record.ts";
import { dangerNext, type Move, MOVES, type Puzzle, startOf, targetOf } from "./puzzle.ts";
import { solve } from "./solve.ts";

const { puzzle, best } = puzzleFor("2026-12-28");
const bestMoves = solve(puzzle)?.moves ?? [];
const play = (day: DayRecord, moves: readonly Move[]) => moves.reduce((d, move) => advance(puzzle, d, move).day, day);

/** 안전하게 걷다가 처음으로 들킬 수 있는 곳에서 들킨다. */
function getCaught(board: Puzzle, day: DayRecord): { before: DayRecord; after: DayRecord } {
  for (const queue = [day]; queue.length > 0; ) {
    const before = queue.shift()!;
    const state = replay(board, before.moves);
    const danger = dangerNext(state);
    for (const move of MOVES) {
      const to = targetOf(board, state.at, move);
      if (to === null) continue;
      const after = advance(board, before, move).day;
      if (danger.has(to)) return { before, after };
      queue.push(after);
    }
  }
  throw new Error("unreachable");
}

test("걸음을 적어 두고 그대로 되살린다", () => {
  const day = play(EMPTY_DAY, bestMoves.slice(0, 4));
  assert.deepEqual([day.moves.length, day.started, day.best], [4, true, null]);
  assert.equal(replay(puzzle, day.moves).steps, 4);
  assert.equal(undo(day).moves, day.moves.slice(0, 3));
  assert.deepEqual(undo(EMPTY_DAY), EMPTY_DAY);
});

test("들키면 처음 자리로 가고 횟수가 는다", () => {
  const { before, after } = getCaught(puzzle, EMPTY_DAY);
  assert.deepEqual([after.moves, after.caught], ["", before.caught + 1]);
});

test("나가면 기록이 남고, 다시 도전해도 더 나은 기록만 바꾼다", () => {
  const long = play(EMPTY_DAY, ["wait", "wait", "wait", "wait", "wait", "wait", "wait", "wait"]);
  assert.equal(long.moves.length, 8, "내 자리는 늘 안전하다");
  const clean = play(EMPTY_DAY, bestMoves);
  assert.deepEqual(clean.best, { steps: best, caught: 0 });
  assert.equal(replay(puzzle, clean.moves).status, "out");

  const again = retry(clean);
  assert.deepEqual([again.moves, again.caught, again.best], ["", 0, clean.best]);
  const worse = play({ ...again, caught: 3 }, bestMoves);
  assert.deepEqual(worse.best, { steps: best, caught: 0 });
  const better = play({ ...again, best: { steps: best + 3, caught: 0 }, caught: 3 }, bestMoves);
  assert.deepEqual(better.best, { steps: best, caught: 3 });
});

test("갈 수 없는 칸이면 기록이 그대로다", () => {
  const blocked = MOVES.find((move) => targetOf(puzzle, puzzle.start, move) === null);
  assert.ok(blocked);
  assert.equal(advance(puzzle, EMPTY_DAY, blocked).day, EMPTY_DAY);
});

test("이상한 저장값은 버린다", () => {
  assert.equal(parseStore(null), null);
  assert.equal(parseStore([]), null);
  assert.deepEqual(parseStore({}), EMPTY_STORE);
  const day = { moves: "ur", caught: 1, started: true, best: { steps: 12, caught: 0 } };
  const store = {
    guided: true,
    days: { "2026-12-28": day, "2026-13-01": day, "2026-12-29": { ...day, moves: "x" }, "2026-12-30": { ...day, best: 3 } },
  };
  assert.deepEqual(parseStore(store), {
    guided: true,
    days: { "2026-12-28": day, "2026-12-30": { ...day, best: null } },
  });
  assert.deepEqual(replay(puzzle, "u".repeat(50)), startOf(puzzle));
});

test("최근 30판과 지금 하는 판만 남긴다", () => {
  let store = EMPTY_STORE;
  for (let i = 1; i <= 31; i++) store = withDay(store, `2027-01-${String(i).padStart(2, "0")}`, EMPTY_DAY);
  assert.equal(Object.keys(store.days).length, 30);
  store = withDay(store, "2026-12-26", EMPTY_DAY);
  assert.ok(store.days["2026-12-26"] && store.days["2027-01-31"]);
});
