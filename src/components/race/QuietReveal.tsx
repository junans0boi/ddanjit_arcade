"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { usePaused } from "@/lib/pause";
import { CROWD_FROM } from "@/lib/race/roster";
import { Portrait } from "./Portrait";
import type { Race } from "./race";
import { ReplayNote } from "./ReplayNote";

/** 움직임 줄이기 설정일 때. 달리는 대신 순위를 하나씩 읽어 준다. 뽑히는 자리는 마지막에 나온다. */
export function QuietReveal({ race, replay, onEnd }: { race: Race; replay: string | null; onEnd: () => void }) {
  const crowd = race.names.length >= CROWD_FROM;
  const { names, plan } = race;
  const paused = usePaused();
  const [shown, setShown] = useState(0);
  const finish = useEffectEvent(onEnd);
  const ranks = plan.order.map((_, i) => (plan.mode === "last" ? i : names.length - 1 - i));
  const left = names.length - shown;

  useEffect(() => {
    if (paused) return;
    // 마지막 두 사람 앞에서만 조금 더 뜸을 들인다.
    // 사람이 많으면 앞쪽은 빨리 넘긴다. 서른 명이어도 15초 안쪽이다.
    const wait = left === 0 ? 1200 : left <= 2 ? 1100 : crowd && left > 5 ? 300 : 450;
    const timer = setTimeout(() => (left === 0 ? finish() : setShown((value) => value + 1)), wait);
    return () => clearTimeout(timer);
  }, [left, paused, crowd]);

  return (
    <div className="flex flex-1 flex-col gap-4">
      <h2 className="font-display text-2xl">순위 발표</h2>
      <ol aria-live="polite" className="flex-1">
        {ranks.slice(0, shown).map((rank) => (
          <li key={rank} className={`flex items-center gap-3 border-b-2 border-line ${crowd ? "py-0.5" : "py-1"}`}>
            <span className={`w-12 font-display ${crowd ? "text-lg" : "text-xl"}`}>{rank + 1}등</span>
            <Portrait index={plan.order[rank]} size={crowd ? 28 : 40} />
            <span className={`min-w-0 flex-1 truncate ${crowd ? "" : "text-lg"}`}>{names[plan.order[rank]]}</span>
          </li>
        ))}
      </ol>
      <div className="sticky bottom-0 flex items-stretch gap-2.5 bg-bg py-3">
        {replay && <ReplayNote when={replay} />}
        <button type="button" className={`btn-secondary ${replay ? "!w-auto shrink-0" : ""}`} onClick={onEnd}>
          건너뛰기
        </button>
      </div>
    </div>
  );
}
