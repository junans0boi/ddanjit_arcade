"use client";

import { useEffect, useState } from "react";
import { labelFlipped, rotationFor } from "@/lib/ladder/wheel";

const point = (angle: number, radius: number) => {
  const rad = (angle * Math.PI) / 180;
  return `${(radius * Math.sin(rad)).toFixed(3)} ${(-radius * Math.cos(rad)).toFixed(3)}`;
};

const short = (label: string, max: number) => {
  const chars = [...label];
  return chars.length > max ? `${chars.slice(0, max - 1).join("")}…` : label;
};

const FILLS = [
  "var(--surface)",
  "color-mix(in srgb, var(--accent) 22%, var(--surface))",
  "color-mix(in srgb, var(--accent) 42%, var(--surface))",
];

/**
 * 결과(winner)는 밖에서 정하고, 원판은 그 칸에 맞춰 멈춘다.
 * spinId가 바뀌고 animate이면 durationMs 동안 돈다. winner가 null이면 멈춰 있다.
 */
export function Wheel({
  labels,
  winner,
  spinId,
  animate,
  durationMs,
}: {
  labels: string[];
  winner: number | null;
  spinId: number;
  animate: boolean;
  durationMs: number;
}) {
  const [view, setView] = useState({ rotation: 0, moving: false });
  const count = labels.length;

  useEffect(() => {
    if (winner === null || winner < 0) return;
    // 처음 그려진 뒤에 각도를 바꿔야 회전이 보인다.
    const timer = setTimeout(() => {
      setView((prev) => ({ rotation: rotationFor(prev.rotation, winner, count, animate ? 5 : 0), moving: animate }));
    }, 30);
    return () => clearTimeout(timer);
  }, [spinId, winner, count, animate]);

  const size = count <= 12 ? 8 : count <= 24 ? 6 : 4;

  return (
    <div className="relative mx-auto w-full max-w-80" aria-hidden="true">
      <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2 border-x-[12px] border-t-[20px] border-x-transparent border-t-danger" />
      <svg viewBox="-102 -102 204 204" className="mt-2 block w-full">
        <g
          className="motion-reduce:!transition-none"
          style={{
            transform: `rotate(${view.rotation}deg)`,
            transition: view.moving ? `transform ${durationMs - 100}ms cubic-bezier(0.15, 0.8, 0.2, 1)` : "none",
          }}
        >
          {count < 2 && <circle r="100" fill={FILLS[1]} stroke="var(--border)" />}
          {labels.map((label, i) => {
            const step = 360 / count;
            const mid = (i + 0.5) * step;
            // 첫 칸과 마지막 칸이 같은 색으로 붙지 않게 한다.
            const fill = FILLS[count % 3 === 1 && i === count - 1 ? 1 : i % 3];
            // 멈췄을 때 왼쪽 절반에 오는 칸은 글자를 바깥에서 안쪽으로 읽히게 뒤집는다.
            const flipped = labelFlipped(mid, view.rotation);
            return (
              <g key={i}>
                {count > 1 && (
                  <path
                    d={`M0 0 L${point(i * step, 100)} A100 100 0 0 1 ${point((i + 1) * step, 100)} Z`}
                    fill={fill}
                    stroke="var(--border)"
                    strokeWidth="0.5"
                  />
                )}
                <text
                  transform={flipped ? `rotate(${mid + 90}) translate(-94 0)` : `rotate(${mid - 90}) translate(94 0)`}
                  textAnchor={flipped ? "start" : "end"}
                  dominantBaseline="central"
                  fontSize={size}
                  fill="var(--text-primary)"
                >
                  {short(label, count <= 12 ? 8 : 7)}
                </text>
              </g>
            );
          })}
        </g>
        <circle r="8" fill="var(--surface)" stroke="var(--border)" />
      </svg>
    </div>
  );
}
