"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { StampLine } from "@/components/attendance/StampLine";
import { Icon } from "@/components/Icon";
import { ExitDoor, Person } from "@/components/office";
import { ShareActions } from "@/components/ShareActions";
import { gameOf } from "@/lib/games";
import type { Daily } from "@/lib/kaltoe/daily";
import type { DayRecord } from "@/lib/kaltoe/record";
import { caughtText, type Challenge, compare, gradeOf, shareOf, titleOf } from "@/lib/kaltoe/result";
import { gradeCodeOf, type Tally } from "@/lib/kaltoe/tally";
import { WEEKDAYS, weekdayOf } from "@/lib/time";
import { Crowd } from "./Crowd";

export interface ResultProps {
  daily: Daily;
  isToday: boolean;
  day: DayRecord;
  /** 방금 나간 걸음 수. 가장 잘한 기록보다 못할 수 있다. */
  steps: number;
  challenge: Challenge | null;
  /** 남들의 등급 분포. 아직 못 받았거나 받지 못하면 null이고 그 자리는 비운다. */
  tally: Tally | null;
  /** 방금 끝났으면 결과로 초점을 옮긴다. */
  focus: boolean;
  onRetry: () => void;
  onToday: () => void;
}

const OUTCOME = { win: "이겼어요!", draw: "비겼어요!", lose: "아깝게 졌어요" } as const;

function nudge(extra: number): string {
  if (extra === 0) return "더 줄일 수 없는 완벽한 퇴근이에요.";
  if (extra <= 2) return `딱 ${extra}걸음만 줄이면 칼퇴예요.`;
  return `${extra}걸음 더 빠른 길이 있어요.`;
}

/** 늘 이 판에서 가장 잘한 기록을 보여 주고 공유한다. */
export function Result({ daily, isToday, day, steps, challenge, tally, focus, onRetry, onToday }: ResultProps) {
  const { date, no, best } = daily;
  const score = day.best ?? { steps, caught: day.caught };
  const grade = gradeOf(score.steps, best);
  const extra = score.steps - best;
  const versus = challenge && compare(score, challenge);
  const share = shareOf(date, score, best);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focus) heading.current?.focus({ preventScroll: true });
  }, [focus]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div className="text-center">
        <div className="flex items-end justify-center" aria-hidden="true">
          <ExitDoor open className="size-24" />
          <Person role="me" facing="right" hasBag className="-ml-3 size-20" />
        </div>
        <p className="mt-3 text-muted">
          {titleOf(no)} · {WEEKDAYS[weekdayOf(date)]}요일
        </p>
        <h2 ref={heading} tabIndex={-1} className="font-display text-6xl leading-tight text-lamp outline-none!">
          {grade}
        </h2>
        <p className="font-display text-xl">
          {score.steps}걸음 <span className="text-muted">/ 최단 {best}</span> · {caughtText(score.caught)}
        </p>
        <p className="mt-1 text-muted">
          {steps > score.steps && `방금은 ${steps}걸음. 기록은 그대로예요. `}
          {nudge(extra)}
        </p>
      </div>

      {versus && challenge && (
        <p className="card text-center">
          <b className="block font-display text-2xl font-normal">{OUTCOME[versus.outcome]}</b>
          {versus.text}
          <span className="block text-muted">
            친구 {challenge.steps}걸음, {caughtText(challenge.caught)}
          </span>
        </p>
      )}

      {tally?.enough && <Crowd tally={tally} mine={gradeCodeOf(score.steps, best)} isToday={isToday} />}

      {extra > 0 && (
        <button type="button" onClick={onRetry} className="btn-secondary min-h-14">
          최단 도전
        </button>
      )}
      <ShareActions
        slug="kaltoe"
        {...share}
        card={{ eyebrow: titleOf(no), title: grade, score: `${score.steps}걸음 (최단 ${best}), ${caughtText(score.caught)}` }}
      />

      {isToday ? (
        <StampLine />
      ) : (
        <button type="button" onClick={onToday} className="btn-secondary min-h-14">
          오늘 판 하러 가기
        </button>
      )}
      {extra === 0 && (
        <button type="button" onClick={onRetry} className="btn-secondary">
          다시 풀기
        </button>
      )}
      {isToday && gameOf("nunchi").open && (
        <Link href="/nunchi" className="flex min-h-11 items-center justify-between gap-2">
          나온 김에, 다수는 뭘 골랐을까요?
          <Icon name="arrow" />
        </Link>
      )}
    </div>
  );
}
