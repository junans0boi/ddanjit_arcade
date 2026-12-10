"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { StampBoard } from "./StampBoard";
import { type Celebration as Event, subscribeCelebration, useQuest } from "./questStore";

const TOAST_MS = 3200;

/**
 * 퀘스트를 하나 채우면 아래쪽 알림, 셋을 다 채우면 "참 잘했어요" 도장 화면.
 * 한 판이 끝난 결과 화면 위에 뜬다. 보스 키 화면은 맨 위 층이라 이보다 위에 온다.
 */
export function Celebration() {
  const [event, setEvent] = useState<Event | null>(null);
  const quest = useQuest();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => subscribeCelebration(setEvent), []);

  useEffect(() => {
    if (event?.kind !== "progress") return;
    const timer = window.setTimeout(() => setEvent(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [event]);

  useEffect(() => {
    if (event?.kind === "stamp") closeButton.current?.focus();
  }, [event]);

  if (!event) return null;

  if (event.kind === "progress") {
    return (
      <div
        role="status"
        className="animate-pop-up fixed inset-x-4 bottom-5 z-40 mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-text-primary px-4 py-3.5 text-white shadow-lg"
      >
        <span className="font-display text-xl text-gold tabular-nums">
          {event.done}/{event.total}
        </span>
        <span className="min-w-0 flex-1 text-sm font-bold">
          퀘스트 완료! {event.label}
          <span className="block text-xs font-normal text-white/70">
            {event.total - event.done}개 더 하면 오늘 도장
          </span>
        </span>
        <Link href="/" className="shrink-0 rounded-lg bg-white/15 px-3 py-2 text-xs font-extrabold" onClick={() => setEvent(null)}>
          남은 퀘스트
        </Link>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-bg/95 p-5 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-sm flex-col gap-5 text-center">
        <p
          aria-hidden="true"
          className="animate-stamp-big mx-auto mt-2 grid size-44 rotate-[-14deg] place-items-center rounded-full border-[7px] border-stamp font-display text-[34px] leading-tight text-stamp shadow-[inset_0_0_0_4px_var(--bg),inset_0_0_0_7px_var(--stamp)]"
        >
          참 잘
          <br />
          했어요
        </p>
        <div>
          <h2 id="celebration-title" className="text-2xl font-extrabold">
            오늘 도장을 찍었어요
          </h2>
          <p className="mt-1 text-text-muted">
            오늘의 딴짓 {event.total}개를 다 했어요.
            {event.streak > 1 && ` ${event.streak}일 연속!`}
          </p>
        </div>
        <div className="card text-left">
          <StampBoard today={quest?.today ?? null} stamps={quest?.stamps ?? []} streak={event.streak} animateToday />
        </div>
        <p className="text-sm text-text-muted">내일 자정(한국 시간)에 새 퀘스트가 열려요.</p>
        <div className="grid grid-cols-2 gap-2.5">
          <Link href="/" className="btn-secondary flex items-center justify-center" onClick={() => setEvent(null)}>
            홈으로
          </Link>
          <button ref={closeButton} type="button" className="btn-primary !min-h-12 !text-base" onClick={() => setEvent(null)}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
