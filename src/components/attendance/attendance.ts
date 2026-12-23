"use client";

import { useMemo } from "react";
import { requestRecordsSync } from "@/components/records/records";
import { track } from "@/lib/analytics/track";
import {
  ATTENDANCE_KEY,
  EMPTY,
  finish,
  type FinishOptions,
  type FinishResult,
  monthCount,
  parseAttendance,
} from "@/lib/attendance/attendance";
import { GAME_SLUGS, type GameSlug } from "@/lib/games";
import { readStored, useStored, writeStored } from "@/lib/storage";
import { kstDate } from "@/lib/time";
import { useToday } from "@/lib/useToday";

/**
 * 한 판이 끝났을 때 한 번 부른다. 도장과 최고 기록을 남기고 complete를 측정한다.
 * 화면은 바꾸지 않는다. 결과 화면이 돌려받은 값과 <StampLine />으로 보여 준다.
 */
export function finishGame(slug: GameSlug, options?: FinishOptions): FinishResult {
  track("complete", slug);
  const { state, result } = finish(readStored(ATTENDANCE_KEY, parseAttendance, EMPTY), slug, kstDate(), options);
  writeStored(ATTENDANCE_KEY, state);
  // 오래된 날이 저장값에서 밀려나기 전에 내 기록 장부에 옮겨 둔다.
  if (slug === "kaltoe" || slug === "nunchi") requestRecordsSync();
  return result;
}

export interface AttendanceView {
  /** 오늘 KST 날짜 */
  today: string;
  /** 도장을 받은 날짜, 오름차순 */
  dates: string[];
  /** 이번 달에 도장을 받은 날 수 */
  monthCount: number;
  /** 오늘 끝낸 오늘의 게임 */
  doneToday: readonly GameSlug[];
}

/** 서버 렌더와 첫 그리기에서는 null */
export function useAttendance(): AttendanceView | null {
  const today = useToday();
  const [{ dates, last }, , ready] = useStored(ATTENDANCE_KEY, parseAttendance, EMPTY);
  return useMemo(
    () =>
      today && ready
        ? { today, dates, monthCount: monthCount(dates, today), doneToday: GAME_SLUGS.filter((slug) => last[slug] === today) }
        : null,
    [today, dates, last, ready],
  );
}
