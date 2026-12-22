/** 모든 "하루"는 한국 시간(UTC+9, 서머타임 없음) 기준이다. 날짜는 "YYYY-MM-DD" 글로 다룬다. */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 주어진 시각의 KST 날짜 "YYYY-MM-DD" */
export function kstDate(now: Date = new Date()): string {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);

/** 달력에 있는 "YYYY-MM-DD"인가. 저장값과 주소 값을 읽을 때 쓴다. */
export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = toTime(value);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

export const addDays = (date: string, days: number): string =>
  new Date(toTime(date) + days * DAY_MS).toISOString().slice(0, 10);

/** from에서 to까지 며칠인가. to가 앞서면 음수 */
export const daysBetween = (from: string, to: string): number => (toTime(to) - toTime(from)) / DAY_MS;

export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;

/** 월요일 0 … 일요일 6 */
export const weekdayOf = (date: string): number => (new Date(toTime(date)).getUTCDay() + 6) % 7;
