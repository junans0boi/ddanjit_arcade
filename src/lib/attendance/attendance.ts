/** 출근부: 도장을 받은 날과 게임별 최고 기록. 순수 로직만 둔다. 이 브라우저에만 남는다. */
import { type GameSlug, gameOf, isGameSlug } from "../games.ts";
import { addDays, isDate, weekdayOf } from "../time.ts";

export const ATTENDANCE_KEY = "ddanjit:v2";

export interface Attendance {
  /** 도장을 받은 KST 날짜, 오름차순 */
  dates: string[];
  best: Partial<Record<GameSlug, number>>;
  /** 오늘의 게임별로 마지막으로 끝낸 KST 날짜. 지난 판은 넣지 않는다. */
  last: Partial<Record<GameSlug, string>>;
}

export const EMPTY: Attendance = { dates: [], best: {}, last: {} };

/** 저장값 읽기. 모르는 모양이면 null, 일부만 깨졌으면 그 부분만 버린다. */
export function parseAttendance(data: unknown): Attendance | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
  const { dates, best, last } = data as Record<string, unknown>;
  return {
    dates: Array.isArray(dates) ? [...new Set(dates.filter(isDate))].sort() : [],
    best: Object.fromEntries(
      Object.entries(typeof best === "object" && best !== null ? best : {}).filter(
        ([slug, value]) => isGameSlug(slug) && Number.isFinite(value),
      ),
    ),
    last: Object.fromEntries(
      Object.entries(typeof last === "object" && last !== null ? last : {}).filter(
        ([slug, value]) => isGameSlug(slug) && isDate(value),
      ),
    ),
  };
}

export interface FinishOptions {
  /** 이번 판의 기록. 저장된 것보다 나으면 바꾼다. */
  best?: number;
  /** 걸음 수처럼 작을수록 좋은 기록이면 true */
  lowerIsBetter?: boolean;
  /** 지난 판처럼 도장을 주지 않을 때 false */
  stamp?: boolean;
}

export interface FinishResult {
  /** 이번 판으로 오늘 도장을 받았는지. 이미 받았으면 false */
  stampedNow: boolean;
  /** 이번 판까지 넣은 최고 기록. 기록을 남긴 적이 없으면 undefined */
  best?: number;
  /** 첫 기록이거나 이전 기록보다 나으면 true. 같으면 false */
  isNewBest: boolean;
}

export function finish(
  state: Attendance,
  slug: GameSlug,
  today: string,
  { best, lowerIsBetter = false, stamp = true }: FinishOptions = {},
): { state: Attendance; result: FinishResult } {
  const counts = stamp && gameOf(slug).section === "today";
  const stampedNow = counts && !state.dates.includes(today);
  const old = state.best[slug];
  const isNewBest =
    best !== undefined && Number.isFinite(best) && (old === undefined || (lowerIsBetter ? best < old : best > old));
  return {
    state: {
      dates: stampedNow ? [...state.dates, today].sort() : state.dates,
      best: isNewBest ? { ...state.best, [slug]: best } : state.best,
      last: counts ? { ...state.last, [slug]: today } : state.last,
    },
    result: { stampedNow, best: isNewBest ? best : old, isNewBest },
  };
}

/** today가 든 달에 도장을 받은 날 수 */
export const monthCount = (dates: readonly string[], today: string): number =>
  dates.filter((date) => date.startsWith(today.slice(0, 7))).length;

/** today가 든 달의 달력. 한 줄은 월요일부터 7칸이고 이 달이 아닌 칸은 null */
export function monthGrid(today: string): (string | null)[][] {
  const month = today.slice(0, 7);
  const weeks: (string | null)[][] = [];
  for (let monday = addDays(`${month}-01`, -weekdayOf(`${month}-01`)); ; monday = addDays(monday, 7)) {
    const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i)).map((d) => (d.startsWith(month) ? d : null));
    if (week.every((date) => date === null)) return weeks;
    weeks.push(week);
  }
}
