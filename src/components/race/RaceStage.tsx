"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { Race } from "./race";
import { runStage } from "./paint/stage";
import { ReplayNote } from "./ReplayNote";

/** 경기 화면. 그리기는 모두 캔버스가 하고, React는 시작과 끝만 안다. */
export function RaceStage({
  race,
  replay,
  onRanks,
  onEnd,
}: {
  race: Race;
  /** 다시 보기일 때, 그 경주를 달린 때 */
  replay: string | null;
  onRanks: (order: number[]) => void;
  onEnd: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const handleRanks = useEffectEvent(onRanks);
  const handleEnd = useEffectEvent(onEnd);

  useEffect(() => {
    if (!canvasRef.current || !captionRef.current) return;
    return runStage({
      canvas: canvasRef.current,
      caption: captionRef.current,
      plan: race.plan,
      names: race.names,
      onRanks: (order) => handleRanks(order),
      onEnd: () => handleEnd(),
    });
  }, [race]);

  return (
    <div className="flex flex-1 flex-col justify-center gap-3">
      <div
        className="relative -mx-4 overflow-hidden sm:mx-0 sm:rounded-2xl"
        // 남는 화면을 채우되, 사람이 적으면 한 줄이 지나치게 높아지지 않게 한다.
        style={{ height: `min(calc(100dvh - 8.75rem), ${14 + race.names.length * 9}rem)`, minHeight: "18rem" }}
      >
        {/* 캔버스 위의 모서리 탭도 보스 키로 세도록 입력은 바깥 상자가 받는다. */}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${replay ? `${replay} 경주를 다시 보는 중이에요. ` : ""}${race.names.length}명이 퇴근길을 달리고 있어요. 끝나면 순위를 글로 보여 드려요.`}
          className="pointer-events-none block size-full font-display"
        />
        <p
          ref={captionRef}
          data-show="false"
          className="pointer-events-none absolute inset-x-0 top-2 mx-auto w-fit max-w-[92%] rounded-xl bg-ink px-3.5 py-1.5 text-center font-display text-lg leading-snug text-white opacity-0 transition-opacity duration-150 data-[big=true]:top-6 data-[big=true]:bg-lamp data-[big=true]:px-5 data-[big=true]:text-3xl data-[big=true]:text-ink data-[show=true]:opacity-100"
        />
      </div>
      <div className="flex items-stretch gap-2.5">
        {replay && <ReplayNote when={replay} />}
        <button type="button" className={`btn-secondary ${replay ? "!w-auto shrink-0" : ""}`} onClick={onEnd}>
          건너뛰기
        </button>
      </div>
    </div>
  );
}
