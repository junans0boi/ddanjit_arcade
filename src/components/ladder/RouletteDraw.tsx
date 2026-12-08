"use client";

import { useEffect, useState } from "react";
import { Wheel } from "@/components/ladder/Wheel";
import { randomInt } from "@/lib/ladder/ladder";

const SPIN_MS = 3000;

/** 결과마다 한 번씩 돌려 남은 사람 중 한 명을 뽑는다. 뽑힌 사람은 다음 원판에서 빠진다. */
export function RouletteDraw({
  names,
  prizes,
  onDone,
}: {
  names: string[];
  prizes: string[];
  /** 모든 결과를 뽑으면 prizes 순서대로 뽑힌 이름을 넘긴다. */
  onDone: (winners: string[]) => void;
}) {
  const [winners, setWinners] = useState<string[]>([]);
  // 도는 중이거나 방금 멈춘 원판. 다음에 돌리기 전까지 그대로 둔다.
  const [draw, setDraw] = useState<{ seq: number; pool: string[]; winner: number; spinning: boolean } | null>(null);

  useEffect(() => {
    if (!draw?.spinning) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        const next = [...winners, draw.pool[draw.winner]];
        setWinners(next);
        setDraw({ ...draw, spinning: false });
        if (next.length === prizes.length) onDone(next);
      },
      reduced ? 0 : SPIN_MS,
    );
    return () => clearTimeout(timer);
  }, [draw, winners, prizes.length, onDone]);

  const remaining = names.filter((name) => !winners.includes(name));
  const done = winners.length === prizes.length;
  const spinning = draw?.spinning ?? false;
  const last = winners.length - 1;

  function spin() {
    setDraw({ seq: winners.length + 1, pool: remaining, winner: randomInt(remaining.length), spinning: true });
  }

  return (
    <div className="flex flex-col gap-3">
      <Wheel
        labels={draw?.pool ?? names}
        winner={draw?.winner ?? null}
        spinId={draw?.seq ?? 0}
        animate={spinning}
        durationMs={SPIN_MS}
      />
      <p role="status" className="text-center text-xl font-extrabold">
        {spinning ? "도는 중…" : last >= 0 ? `${winners[last]} — ${prizes[last]}` : `먼저 뽑을 것: ${prizes[0]}`}
      </p>
      {!done && (
        <button type="button" onClick={spin} disabled={spinning} className="btn-primary">
          {spinning ? "도는 중…" : `‘${prizes[winners.length]}’ 뽑기`}
        </button>
      )}
    </div>
  );
}
