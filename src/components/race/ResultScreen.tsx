"use client";

import { useEffect, useRef } from "react";
import { StampLine } from "@/components/attendance/StampLine";
import { ShareActions } from "@/components/ShareActions";
import { shareText } from "@/lib/race/result";
import { CROWD_FROM } from "@/lib/race/roster";
import { Portrait } from "./Portrait";
import type { Race } from "./race";

export function ResultScreen({
  race,
  replay,
  onAgain,
  onReplay,
  onEdit,
}: {
  race: Race;
  /** 다시 본 결과일 때, 그 경주를 달린 때 */
  replay: string | null;
  /** 새로 뽑는다 */
  onAgain: () => void;
  /** 이 경주를 그대로 다시 본다 */
  onReplay: () => void;
  onEdit: () => void;
}) {
  const { names, plan } = race;
  const last = plan.mode === "last";
  const crowd = names.length >= CROWD_FROM;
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
        {replay && (
          <p className="mt-2 rounded-xl bg-lamp px-3 py-1 text-sm text-ink">
            {replay} 경주를 다시 봤어요. 새로 뽑지 않았어요.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" className="btn-secondary min-h-14" onClick={onEdit}>
          명단 고치기
        </button>
        <button type="button" className="btn-secondary min-h-14" onClick={onAgain}>
          새로 뽑기
        </button>
      </div>

      <section aria-label="전체 순위">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg">
            전체 순위 <span className="text-muted">{names.length}명</span>
          </h3>
          <button
            type="button"
            className="-mr-2 flex min-h-11 items-center gap-1.5 px-2 font-display text-lamp underline underline-offset-4"
            onClick={onReplay}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 fill-current">
              <path d="M3 1.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z" />
            </svg>
            이 경주 다시 보기
          </button>
        </div>
        <ol
          className={`grid grid-flow-col grid-cols-2 ${crowd ? "gap-x-3 text-[15px]" : "gap-x-5"}`}
          style={{ gridTemplateRows: `repeat(${Math.ceil(names.length / 2)}, auto)` }}
        >
          {plan.order.map((runner, rank) => (
            <li
              key={runner}
              className={`flex min-w-0 items-center border-b-2 border-line ${crowd ? "gap-1.5 py-0.5" : "gap-2 py-1"} ${
                runner === plan.picked ? "text-lamp" : ""
              }`}
            >
              <span className={`shrink-0 font-display ${crowd ? "w-9" : "w-10 text-lg"}`}>{rank + 1}등</span>
              <Portrait index={runner} size={crowd ? 26 : 34} />
              <span className="min-w-0 leading-tight break-all">{names[runner]}</span>
            </li>
          ))}
        </ol>
      </section>

      <ShareActions slug="race" text={shareText(names, plan.order, plan.mode)} url="/race" />
      <StampLine />
    </>
  );
}
