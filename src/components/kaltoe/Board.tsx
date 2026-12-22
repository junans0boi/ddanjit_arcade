"use client";

import { useRef, useState } from "react";
import { Bag, Desk, ExitDoor, Person, Plant } from "@/components/office";
import { describeMove, GUARD_NAMES } from "@/lib/kaltoe/describe";
import {
  beatAt,
  type Cell,
  CELLS,
  COLS,
  columnOf,
  dangerNext,
  type Facing,
  FACINGS,
  type Guard,
  type Move,
  MOVES,
  neighbor,
  ROWS,
  rowOf,
  seenAt,
  type State,
  targetOf,
} from "@/lib/kaltoe/puzzle";
import styles from "./Board.module.css";

const SIZE = 56;
const WIDTH = COLS * SIZE;
const HEIGHT = ROWS * SIZE;
/** 이만큼 밀면 한 걸음 */
const SWIPE = 22;
const GUARD_COLORS = [undefined, "#7a4b3a", "#3f6b57"];
const ALL_CELLS = Array.from({ length: CELLS }, (_, cell) => cell);

const spot = (cell: Cell) => ({ x: columnOf(cell) * SIZE, y: rowOf(cell) * SIZE, width: SIZE, height: SIZE });
const shift = (cell: Cell) => ({ transform: `translate(${columnOf(cell) * SIZE}px, ${rowOf(cell) * SIZE}px)` });

export interface BoardProps {
  /** 그릴 순간. 들킨 순간이면 그때의 시선을, 아니면 다음 순간의 시선을 빗금으로 그린다. */
  state: State;
  onMove: (move: Move) => void;
  /** 들킨 순간의 말풍선 */
  bubble?: { guard: number; line: string };
  /** 첫 안내: 손가락이 가리킬 칸 */
  finger?: Cell;
  /** 갈 수 없는 칸을 눌렀을 때 */
  onBlocked: (cell: Cell) => void;
  /** 방금 막혔으면 count가 는다. 그때마다 나와 그 칸이 흔들린다. */
  nope: { cell: Cell | null; active: boolean; count: number };
}

export function Board({ state, onMove, onBlocked, bubble, finger, nope }: BoardProps) {
  const { puzzle, at, steps, hasBag, status } = state;
  const { tiles, guards, bag, exit } = puzzle;
  const caught = status === "caught";
  const seen = caught ? seenAt(puzzle, steps) : null;
  const danger = dangerNext(state);
  const isHatched = (cell: Cell) => (seen ? seen[cell] : status === "playing" && danger.has(cell));
  const hiding = tiles[at] === "plant";
  const lastFacing = useLastFacing(at);

  return (
    <div
      className={`relative mx-auto aspect-3/4 w-full max-w-[max(16.5rem,calc((100dvh-15.5rem)*0.75))] ${caught ? styles.shake : ""}`}
    >
      <Surface onMove={onMove} onBlocked={onBlocked}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="block size-full rounded-xl bg-floor">
          <defs>
            <pattern id="kaltoe-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="9" height="9" fill="var(--danger)" opacity=".28" />
              <rect width="4" height="9" fill="var(--danger)" opacity=".85" />
            </pattern>
          </defs>

          {ALL_CELLS.map(
            (cell) =>
              (columnOf(cell) + rowOf(cell)) % 2 === 1 && <rect key={cell} {...spot(cell)} fill="#fff" opacity=".28" />,
          )}
          {ALL_CELLS.map((cell) => (
            <rect
              key={cell}
              {...spot(cell)}
              data-danger={isHatched(cell) || undefined}
              className={styles.hatch}
              fill="url(#kaltoe-hatch)"
              opacity={isHatched(cell) ? 1 : 0}
            />
          ))}

          {/* 갈 수 있는 옆 칸 */}
          {status === "playing" &&
            MOVES.map((move) => {
              const to = move === "wait" ? null : targetOf(puzzle, at, move);
              return (
                to !== null &&
                !danger.has(to) && (
                  <rect
                    key={move}
                    x={columnOf(to) * SIZE + 4}
                    y={rowOf(to) * SIZE + 4}
                    width={SIZE - 8}
                    height={SIZE - 8}
                    rx="10"
                    fill="#3b7cff"
                    fillOpacity=".1"
                    stroke="#3b7cff"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    opacity=".75"
                  />
                )
              );
            })}

          {guards.map((guard, i) => (
            <Route key={i} guard={guard} />
          ))}

          {tiles.map((tile, cell) =>
            tile === "desk" ? (
              <Desk key={cell} {...spot(cell)} />
            ) : (
              tile === "partition" && (
                <Partition
                  key={cell}
                  cell={cell}
                  above={tiles[cell - COLS] === "partition"}
                  below={tiles[cell + COLS] === "partition"}
                />
              )
            ),
          )}
          <ExitDoor {...spot(exit)} open={hasBag} />
          {!hasBag && (
            <g className={finger === bag ? styles.finger : undefined}>
              <Bag x={columnOf(bag) * SIZE + 7} y={rowOf(bag) * SIZE + 7} width={42} height={42} />
            </g>
          )}

          {guards.map((guard, i) => {
            const beat = beatAt(guard, steps);
            return (
              <g key={i} className={styles.slide} style={shift(beat.at)}>
                <g key={steps} className={steps > 0 ? styles.hop : undefined}>
                  {/* 서 있을 때는 이제 볼 쪽으로 고개를 돌려 둔다. 빗금과 같은 방향이다. */}
                  <Person
                    role="boss"
                    color={GUARD_COLORS[i]}
                    facing={caught ? beat.facing : beatAt(guard, steps + 1).facing}
                    width={SIZE}
                    height={SIZE}
                  />
                </g>
                {bubble?.guard === i && <Mark />}
              </g>
            );
          })}

          <g className={styles.slide} style={shift(at)}>
            <g key={nope.count} className={nope.active ? styles.nope : undefined}>
              <g key={steps} className={status === "out" ? styles.leave : steps > 0 && !nope.active ? styles.hop : undefined}>
                <Person
                  role="me"
                  facing={status === "out" ? "up" : lastFacing}
                  hasBag={hasBag}
                  y={hiding ? -20 : 0}
                  width={SIZE}
                  height={SIZE}
                />
              </g>
              {status === "playing" && danger.has(at) && <Mark />}
            </g>
          </g>

          {tiles.map((tile, cell) => tile === "plant" && <Plant key={cell} {...spot(cell)} />)}

          {nope.active && nope.cell !== null && (
            <rect
              key={nope.count}
              {...spot(nope.cell)}
              className={styles.nope}
              fill="none"
              stroke="#1e2550"
              strokeWidth="3"
              rx="8"
              opacity=".6"
            />
          )}
        </svg>

        {/* 키보드와 낭독기로 누르는 단추. 옆 칸 위에 놓이고, 걸어도 초점이 따라간다. */}
        {status === "playing" &&
          MOVES.map((move) => {
            const cell = neighbor(at, move);
            return (
              <button
                key={move}
                type="button"
                data-move={move}
                aria-label={describeMove(state, move, danger)}
                aria-disabled={targetOf(puzzle, at, move) === null}
                onMouseDown={(event) => event.preventDefault()}
                className="absolute h-[12.5%] w-[16.667%] rounded-lg focus-visible:outline-[#3b57d6]"
                style={
                  cell === null
                    ? { left: 0, top: 0, width: 1, height: 1 }
                    : { left: `${(columnOf(cell) / COLS) * 100}%`, top: `${(rowOf(cell) / ROWS) * 100}%` }
                }
              />
            );
          })}
      </Surface>

      {finger !== undefined && finger !== bag && <Finger cell={finger} />}
      {bubble && <Bubble at={beatAt(guards[bubble.guard], steps).at} name={GUARD_NAMES[bubble.guard]} line={bubble.line} />}
    </div>
  );
}

/** 누르기와 밀기를 한 걸음으로 바꾼다. */
function Surface({
  onMove,
  onBlocked,
  children,
}: Pick<BoardProps, "onMove" | "onBlocked"> & { children: React.ReactNode }) {
  const press = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false);

  return (
    <div
      role="group"
      aria-label="사무실"
      tabIndex={-1}
      data-kaltoe-board
      className="absolute inset-0 touch-none select-none outline-none!"
      onPointerDown={(event) => {
        swiped.current = false;
        press.current = event.isPrimary ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
      }}
      onPointerMove={(event) => {
        const from = press.current;
        if (!from || from.id !== event.pointerId) return;
        const dx = event.clientX - from.x;
        const dy = event.clientY - from.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
        press.current = null;
        swiped.current = true;
        onMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
      }}
      onPointerCancel={() => (press.current = null)}
      onPointerLeave={(event) => event.pointerType === "mouse" && (press.current = null)}
      onClick={(event) => {
        press.current = null;
        // 밀고 나서 따라오는 click
        if (swiped.current && event.detail > 0) {
          swiped.current = false;
          return;
        }
        const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-move]") : null;
        if (button) return onMove(button.dataset.move as Move);
        const box = event.currentTarget.getBoundingClientRect();
        const column = Math.floor(((event.clientX - box.left) / box.width) * COLS);
        const row = Math.floor(((event.clientY - box.top) / box.height) * ROWS);
        if (column >= 0 && row >= 0 && column < COLS && row < ROWS) onBlocked(row * COLS + column);
      }}
    >
      {children}
    </div>
  );
}

/** 마지막으로 움직인 쪽을 본다. 되돌리거나 처음 자리로 오면 문이 있는 위쪽을 본다. */
function useLastFacing(at: Cell) {
  const [last, setLast] = useState<{ at: Cell; facing: Facing }>({ at, facing: "up" });
  if (last.at === at) return last.facing;
  const move = MOVES.find((candidate) => neighbor(last.at, candidate) === at);
  const facing = move && move !== "wait" ? move : "up";
  setLast({ at, facing });
  return facing;
}

/** 부장님이 다니는 길, 또는 제자리에서 도는 방향 */
function Route({ guard }: { guard: Guard }) {
  const cells = [...new Set(guard.beats.map(({ at }) => at))];
  const center = (cell: Cell) => `${(columnOf(cell) + 0.5) * SIZE} ${(rowOf(cell) + 0.5) * SIZE}`;
  const style = { fill: "none", stroke: "#1e2550", strokeWidth: 3, strokeLinecap: "round", opacity: 0.45 } as const;
  if (cells.length > 1) {
    return (
      <g {...style}>
        <path d={`M${cells.map(center).join("L")}`} strokeDasharray="1 8" strokeWidth="5" />
        {[cells[0], cells[cells.length - 1]].map((cell) => (
          <circle key={cell} cx={(columnOf(cell) + 0.5) * SIZE} cy={(rowOf(cell) + 0.5) * SIZE} r="7" />
        ))}
      </g>
    );
  }
  return (
    <g transform={`translate(${center(cells[0])}) scale(${isClockwise(guard) ? 1 : -1} 1)`} {...style}>
      <path d="M-24 3A24 24 0 0 1 3-24M24-3A24 24 0 0 1-3 24" />
      <path d="M-3-28.500l6 4.5-5 5.500M3 28.500l-6-4.5 5-5.5" />
    </g>
  );
}

/** FACINGS는 시계 방향 순서다. */
const isClockwise = ({ beats }: Guard) =>
  (FACINGS.indexOf(beats[1].facing) - FACINGS.indexOf(beats[0].facing) + 4) % 4 === 1;

/** 길과 시선을 막는 칸막이. 위아래로 이어지면 한 장으로 그린다. */
function Partition({ cell, above, below }: { cell: Cell; above: boolean; below: boolean }) {
  const top = above ? 0 : 5;
  const bottom = below ? SIZE : 49;
  return (
    <svg viewBox="0 0 56 56" {...spot(cell)}>
      {!below && <path d="M10 49h7v5h-7zM39 49h7v5h-7z" fill="#1e2550" />}
      <path d={`M4 ${top}h48v${bottom - top}H4z`} fill="#8b97d3" />
      <path d={`M9 ${above ? 0 : 11}h38v${(below ? SIZE : 44) - (above ? 0 : 11)}H9z`} fill="#a9b4e6" />
      <path d={`M4 ${top}v${bottom - top}M52 ${top}v${bottom - top}`} stroke="#1e2550" strokeWidth="1.8" />
      {!above && <path d="M3 5h50v6H3z" fill="#6573ba" stroke="#1e2550" strokeWidth="1.8" strokeLinejoin="round" />}
      {!below && <path d="M4 49h48" stroke="#1e2550" strokeWidth="1.8" />}
      {!above && (
        <>
          <path d="M14 18h14v11H14z" fill="#fff" />
          <path d="M17 21.5h8M17 25h5" stroke="#8a91b8" strokeWidth="1.5" />
          <path d="M33 22h9v9h-9z" fill="#ffd23f" />
        </>
      )}
    </svg>
  );
}

/** 머리 위 느낌표 */
function Mark() {
  return (
    <g className={styles.pop}>
      <circle cx="45" cy="9" r="9" fill="#c62839" stroke="#fff" strokeWidth="2" />
      <path d="M45 4.500v5.500M45 13.200v.300" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
    </g>
  );
}

function Finger({ cell }: { cell: Cell }) {
  return (
    <svg
      viewBox="0 0 40 48"
      aria-hidden="true"
      className={`pointer-events-none absolute w-[13%] ${styles.finger}`}
      style={{ left: `${((columnOf(cell) + 0.42) / COLS) * 100}%`, top: `${((rowOf(cell) + 0.5) / ROWS) * 100}%` }}
    >
      <path
        d="M12 5q0-3.5 3.5-3.500T19 5v15l1.5-.500q3-1 4 1.5 3-1.5 4.5 1 4-1 4 3.500V34q0 12-12 12-7 0-10-5L4.5 30q-2-3.5.500-5t5 1.500l2 2.500z"
        fill="#fff"
        stroke="#1e2550"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Bubble({ at, name, line }: { at: Cell; name: string; line: string }) {
  const left = ((columnOf(at) + 0.5) / COLS) * 100;
  const below = rowOf(at) < 2;
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-10 ${styles.bubble}`}
      style={below ? { top: `${((rowOf(at) + 1.1) / ROWS) * 100}%` } : { bottom: `${((ROWS - rowOf(at) + 0.1) / ROWS) * 100}%` }}
    >
      <p
        className="absolute w-max max-w-[92%] rounded-2xl border-2 border-ink bg-white px-4 py-2 text-ink"
        style={{ left: `${left}%`, transform: `translateX(-${left}%)`, [below ? "top" : "bottom"]: 0 }}
      >
        <span className="block text-[0.8125rem] leading-tight">{name}</span>
        <span className="font-display text-xl leading-tight">{line}</span>
      </p>
    </div>
  );
}
