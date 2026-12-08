"use client";

import { useEffect, useState } from "react";
import { formatRemaining } from "@/lib/liar/timer";

/** 토론 타이머. 소리는 내지 않는다. 광고를 두지 않는다. */
export function DiscussScreen({
  minutes,
  categoryLabel,
  onDone,
}: {
  minutes: number;
  categoryLabel: string;
  onDone: () => void;
}) {
  // 간격 타이머는 화면이 꺼지면 느려지므로 끝나는 시각을 기준으로 계산한다.
  const [clock, setClock] = useState(() => {
    const now = Date.now();
    return { now, end: now + minutes * 60_000, pausedLeft: null as number | null };
  });
  const left = clock.pausedLeft ?? Math.max(0, clock.end - clock.now);
  const paused = clock.pausedLeft !== null;
  const over = left === 0;

  useEffect(() => {
    if (paused || over) return;
    const tick = () => setClock((current) => ({ ...current, now: Date.now() }));
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [paused, over]);

  function togglePause() {
    const now = Date.now();
    setClock((current) =>
      current.pausedLeft === null
        ? { ...current, now, pausedLeft: Math.max(0, current.end - now) }
        : { now, end: now + current.pausedLeft, pausedLeft: null },
    );
  }

  return (
    <section className="flex flex-col gap-4 text-center">
      <p className="text-sm text-text-muted">카테고리 · {categoryLabel}</p>
      <p role="timer" className={`text-7xl font-extrabold tabular-nums ${over ? "text-danger" : ""}`}>
        {formatRemaining(left)}
      </p>
      <p aria-live="polite">
        {over
          ? "시간 끝! 하나, 둘, 셋에 라이어라고 생각하는 사람을 동시에 가리키세요."
          : paused
            ? "잠시 멈췄어요."
            : "돌아가며 제시어를 한 마디씩 설명하고, 누가 라이어인지 이야기하세요."}
      </p>
      {!over && (
        <button type="button" className="btn-secondary" onClick={togglePause}>
          {paused ? "계속하기" : "일시정지"}
        </button>
      )}
      <button type="button" className="btn-primary" onClick={onDone}>
        지목 결과 입력하기
      </button>
    </section>
  );
}
