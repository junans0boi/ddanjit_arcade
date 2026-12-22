"use client";

import { useEffect, useRef } from "react";
import { StampLine } from "@/components/attendance/StampLine";
import { ShareActions } from "@/components/ShareActions";
import { shareText } from "@/lib/race/result";
import { Portrait } from "./Portrait";
import type { Race } from "./race";

export function ResultScreen({ race, onAgain, onEdit }: { race: Race; onAgain: () => void; onEdit: () => void }) {
  const { names, plan } = race;
  const last = plan.mode === "last";
  const headingRef = useRef<HTMLHeadingElement>(null);

  // 화면이 바뀐 것을 낭독기와 키보드 사용자가 알 수 있게 결과로 옮긴다.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <div className="flex flex-col items-center pt-1 text-center">
        <Portrait index={plan.picked} size={148} mood={last ? "gasp" : "happy"} cheer={!last} />
        <h2 ref={headingRef} tabIndex={-1} className="outline-none">
          <span className="block text-lg text-muted">{last ? "꼴찌, 오늘 당번은" : "오늘의 1등은"}</span>
          <span className="block font-display text-5xl leading-tight text-lamp">{names[plan.picked]}</span>
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" className="btn-secondary min-h-14" onClick={onEdit}>
          명단 고치기
        </button>
        <button type="button" className="btn-secondary min-h-14" onClick={onAgain}>
          다시 달리기
        </button>
      </div>

      <ol aria-label="전체 순위" className="grid grid-flow-col grid-cols-2 gap-x-5" style={{ gridTemplateRows: `repeat(${Math.ceil(names.length / 2)}, auto)` }}>
        {plan.order.map((runner, rank) => (
          <li
            key={runner}
            className={`flex min-w-0 items-center gap-2 border-b-2 border-line py-1 ${runner === plan.picked ? "text-lamp" : ""}`}
          >
            <span className="w-10 shrink-0 font-display text-lg">{rank + 1}등</span>
            <Portrait index={runner} size={34} />
            <span className="min-w-0 leading-tight break-all">{names[runner]}</span>
          </li>
        ))}
      </ol>

      <ShareActions slug="race" text={shareText(names, plan.order, plan.mode)} url="/race" />
      <StampLine />
    </>
  );
}
