"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { GAMES } from "@/lib/games";
import { kstDate } from "@/lib/time";

/** 화면을 켜 둔 채 자정이 지나도 날짜가 바뀌게 1분마다 다시 읽는다. */
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

/** 오늘의 문제 안내. 날짜는 빌드 시각이 아니라 방문 시각의 KST 날짜다. */
export function TodayQuiz() {
  const today = useSyncExternalStore(
    subscribe,
    () => kstDate(),
    () => null,
  );
  const quiz = GAMES.find((game) => game.slug === "quiz");
  // 열리기 전에는 목록에 "준비 중"으로만 보인다.
  if (!quiz?.open) return null;

  const [, month, day] = today?.split("-") ?? [];

  return (
    <section
      aria-labelledby="today-quiz"
      className="card flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:p-[22px]"
    >
      <div>
        <p className="mb-2 text-sm font-extrabold text-accent">
          오늘의 문제
          {today && (
            <time dateTime={today} className="ml-1.5">
              {Number(month)}월 {Number(day)}일
            </time>
          )}
        </p>
        <h2 id="today-quiz" className="mb-2 font-display text-[26px] leading-tight">
          초성 보고 속담 맞히기
        </h2>
        <p className="text-[13px] text-text-muted">하루 한 번, 기회는 5번. 한국 시간 자정에 새 문제로 바뀝니다.</p>
      </div>
      <Link href={quiz.href} className="btn-primary flex items-center justify-center lg:w-44 lg:shrink-0">
        도전하기
      </Link>
    </section>
  );
}
