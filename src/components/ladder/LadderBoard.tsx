"use client";

import { useState } from "react";
import { type Rungs, trace } from "@/lib/ladder/ladder";

const COLUMN = 100;
const ROW = 28;

/** 이름을 누르면 그 사람의 길과 도착한 결과를 연다. results는 도착 위치 순서 */
export function LadderBoard({
  names,
  results,
  rows,
  opened,
  onOpen,
}: {
  names: string[];
  results: string[];
  rows: Rungs;
  opened: number[];
  onOpen: (index: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const width = names.length * COLUMN;
  const height = (rows.length + 1) * ROW;
  const x = (col: number) => (col + 0.5) * COLUMN;
  const y = (row: number) => (row + 1) * ROW;

  const points = (start: number) => {
    const path = trace(rows, start);
    const turns = rows.flatMap((_, row) => [`${x(path[row])},${y(row)}`, `${x(path[row + 1])},${y(row)}`]);
    return [`${x(start)},0`, ...turns, `${x(path[rows.length])},${height}`].join(" ");
  };

  const grid = { gridTemplateColumns: `repeat(${names.length}, minmax(0, 1fr))` };
  const arrived = new Map(opened.map((start) => [trace(rows, start)[rows.length], start]));
  const current = picked !== null && opened.includes(picked) ? picked : null;

  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: `${names.length * 3.75}rem` }}>
        <div className="grid" style={grid}>
          {names.map((name, i) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setPicked(i);
                onOpen(i);
              }}
              aria-pressed={opened.includes(i)}
              className={`mx-0.5 min-h-12 cursor-pointer rounded-lg border px-1 text-sm font-bold break-all ${
                current === i ? "border-accent text-accent" : "border-border bg-surface"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="block w-full"
          style={{ height: `${height / 16}rem` }}
          aria-hidden="true"
        >
          <g stroke="var(--border)" strokeWidth="3">
            {names.map((name, col) => (
              <line key={name} x1={x(col)} y1={0} x2={x(col)} y2={height} vectorEffect="non-scaling-stroke" />
            ))}
            {rows.flatMap((row, r) =>
              row.map(
                (rung, col) =>
                  rung && (
                    <line
                      key={`${r}-${col}`}
                      x1={x(col)}
                      y1={y(r)}
                      x2={x(col + 1)}
                      y2={y(r)}
                      vectorEffect="non-scaling-stroke"
                    />
                  ),
              ),
            )}
          </g>
          {current !== null && (
            <polyline
              points={points(current)}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        <div className="grid" style={grid}>
          {results.map((result, col) => (
            <p
              key={col}
              className={`mx-0.5 flex min-h-12 items-center justify-center rounded-lg border px-1 text-center text-sm break-all ${
                current !== null && arrived.get(col) === current ? "border-accent font-bold text-accent" : "border-border"
              }`}
            >
              {arrived.has(col) ? result : "?"}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
