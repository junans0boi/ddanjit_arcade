"use client";

import Link from "next/link";
import { useAttendance } from "@/components/attendance/attendance";
import { Building } from "@/components/office";
import { gameOf } from "@/lib/games";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { WEEKDAYS, weekdayOf } from "@/lib/time";
import { GameRow } from "./GameRow";
import { Clouds, Passersby, Skyline, Street, Sun } from "./Scenery";

/**
 * 첫 화면. 모바일은 가운데 건물 아래로 오늘의 게임이 흰 면에 올라오고,
 * PC는 왼쪽에 오늘의 게임, 오른쪽에 건물이 선다.
 */
export function Hero() {
  const attendance = useAttendance();
  const today = attendance?.today ?? null;
  const stamped = today !== null && attendance?.dates.includes(today) === true;
  const kaltoe = gameOf("kaltoe");
  const escaped = attendance?.doneToday.includes("kaltoe") === true;
  const answered = attendance?.doneToday.includes("nunchi") === true;
  const guide = escaped
    ? answered
      ? "내일 0시에 새 판이 나와요."
      : "나온 김에 눈치도 한번 볼까요?"
    : stamped
      ? "오늘 창은 이미 껐어요. 칼퇴 판도 남아 있어요."
      : "오늘 판을 끝내면 노란 창의 불이 꺼져요.";

  return (
    <div className="lg:relative lg:h-[640px] lg:overflow-hidden lg:bg-(image:--sky)" style={SKY}>
      <div className="relative h-[398px] overflow-hidden bg-(image:--sky) lg:static lg:h-auto lg:bg-none">
        <Clouds className="absolute inset-x-0 top-0 h-[300px] w-full" />
        <Sun className="absolute top-14 -right-14 size-52 lg:top-48 lg:right-auto lg:left-[41%] lg:size-80" />
        <Skyline className="absolute inset-x-0 bottom-10 h-[250px] w-full lg:h-[420px]" />
        <Street />
        <div className="absolute inset-x-0 bottom-9 mx-auto lg:max-w-6xl lg:px-10">
          <Building
            today={today}
            dates={attendance?.dates ?? []}
            monthCount={attendance?.monthCount ?? 0}
            className="mx-auto h-[334px] w-[300px] lg:mr-6 lg:h-[566px] lg:w-[508px]"
          />
        </div>
        <Passersby />
      </div>

      <header className="absolute inset-x-0 top-0 mx-auto flex max-w-xl items-baseline justify-between gap-3 px-5 pt-3.5 text-white lg:max-w-6xl lg:justify-start lg:px-10 lg:pt-9">
        <h1 className="font-display text-[28px] leading-none lg:text-5xl">
          {SITE_NAME}
          <span className="sr-only">: {SITE_DESCRIPTION}</span>
        </h1>
        <p className="min-h-6 font-display lg:text-xl">
          {today && (
            <time dateTime={today}>
              {Number(today.slice(5, 7))}월 {Number(today.slice(8))}일 {WEEKDAYS[weekdayOf(today)]}요일
            </time>
          )}
        </p>
      </header>

      <div className="relative mx-auto -mt-4 max-w-xl lg:pointer-events-none lg:mt-0 lg:flex lg:h-full lg:max-w-6xl lg:items-center lg:px-10 lg:pt-10">
        <section
          aria-labelledby="today-title"
          className="rounded-t-3xl bg-bg px-5 pt-4 lg:pointer-events-auto lg:w-[25rem] lg:rounded-3xl lg:p-7"
        >
          <h2 id="today-title" className="font-display text-[26px] leading-tight lg:text-4xl">
            {escaped ? "오늘은 칼퇴했어요" : "부장님 몰래 칼퇴하기"}
          </h2>
          <p className="mt-0.5 text-muted lg:mt-2">
            {guide}
          </p>
          <div className="mt-3 lg:mt-5">
            {kaltoe.open ? (
              <Link href={kaltoe.href} className="btn-primary">
                {escaped ? "오늘 판 다시 보기" : "퇴근하러 가기"}
              </Link>
            ) : (
              <p className="btn-primary !cursor-default !bg-surface !text-muted">칼퇴 준비 중</p>
            )}
          </div>
          <div className="mt-1.5 lg:mt-3">
            <GameRow slug="nunchi" note={answered ? "오늘 답했어요. 결과는 내일 0시에!" : undefined} />
          </div>
        </section>
      </div>
    </div>
  );
}

const SKY = {
  "--sky": "linear-gradient(var(--sky-1), var(--sky-2) 42%, var(--sky-3) 80%)",
} as React.CSSProperties;
