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
  if (!quiz) return null;

  const [, month, day] = today?.split("-") ?? [];

  return (
    <section aria-labelledby="today-quiz" className="card flex flex-col gap-2">
      <h2 id="today-quiz" className="text-lg font-extrabold">
        오늘의 문제
        {today && (
          <time dateTime={today} className="ml-2 text-sm font-normal text-text-muted">
            {Number(month)}월 {Number(day)}일
          </time>
        )}
      </h2>
      <p className="text-sm text-text-muted">초성 하나, 속담 하나. 한국 시간 자정마다 새 문제로 바뀝니다.</p>
      {quiz.open ? (
        <Link href={quiz.href} className="btn-primary flex items-center justify-center">
          오늘의 문제 풀기
        </Link>
      ) : (
        <p className="text-sm font-bold">준비 중</p>
      )}
    </section>
  );
}
