"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { usePaused } from "@/lib/pause";
import { Portrait } from "./Portrait";
import type { Race } from "./race";

/** 움직임 줄이기 설정일 때. 달리는 대신 순위를 하나씩 읽어 준다. 뽑히는 자리는 마지막에 나온다. */
export function QuietReveal({ race, onEnd }: { race: Race; onEnd: () => void }) {
  const { names, plan } = race;
  const paused = usePaused();
  const [shown, setShown] = useState(0);
  const finish = useEffectEvent(onEnd);
  const ranks = plan.order.map((_, i) => (plan.mode === "last" ? i : names.length - 1 - i));
  const left = names.length - shown;

  useEffect(() => {
    if (paused) return;
    // 마지막 두 사람 앞에서만 조금 더 뜸을 들인다.
    const wait = left === 0 ? 1200 : left <= 2 ? 1100 : 450;
    const timer = setTimeout(() => (left === 0 ? finish() : setShown((value) => value + 1)), wait);
    return () => clearTimeout(timer);
  }, [left, paused]);

  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="font-display text-2xl">순위 발표</h2>
      <ol aria-live="polite" className="flex-1">
        {ranks.slice(0, shown).map((rank) => (
          <li key={rank} className="flex items-center gap-3 border-b-2 border-line py-1">
            <span className="w-12 font-display text-xl">{rank + 1}등</span>
            <Portrait index={plan.order[rank]} size={40} />
            <span className="min-w-0 flex-1 truncate text-lg">{names[plan.order[rank]]}</span>
          </li>
        ))}
      </ol>
      <button type="button" className="btn-secondary" onClick={onEnd}>
        건너뛰기
      </button>
    </div>
  );
}
