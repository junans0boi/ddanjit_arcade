/** 월급 시계 계산(D15). 입력값은 어디로도 보내지 않는 순수 함수만 둔다. */

export interface SalaryInput {
  /** 월급(원) */
  monthly: number;
  /** 출근 시각 "HH:MM" */
  start: string;
  /** 퇴근 시각 "HH:MM". 출근보다 이르면 다음 날로 본다. */
  end: string;
  /** 한 달 근무일 */
  workDays: number;
  /** 쉬는 요일. 일요일 0 … 토요일 6. 야간 근무는 출근하는 날로 따진다. */
  offDays: number[];
}

/** 공휴일, 연차, 주말 출근처럼 하루만 다르게 볼 때 */
export interface DayOverride {
  /** 기기 날짜 "YYYY-MM-DD" */
  date: string;
  work: boolean;
}

export type Phase = "off" | "before" | "working" | "done";

export interface Earnings {
  phase: Phase;
  /** 이번 근무에서 지금까지 번 돈(원, 버림 전) */
  earned: number;
  /** 하루 몫 */
  daily: number;
  /** 근무 중에 1초마다 오르는 금액 */
  perSecond: number;
  /** 0~1 */
  progress: number;
  /** 출근 전에는 출근까지, 근무 중에는 퇴근까지 남은 초. 그 밖에는 0 */
  secondsLeft: number;
  /** 어제 출근한 근무를 보고 있다. */
  fromYesterday: boolean;
}

export const MAX_MONTHLY = 10_000_000_000;
export const DEFAULT_OFF_DAYS: readonly number[] = [0, 6];
const DAY = 24 * 60 * 60;

/** "09:30" → 자정부터의 초. 형식이 틀리면 null */
export function parseTime(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 : null;
}

/** 입력이 잘못되면 사용자에게 보여 줄 문장, 맞으면 null */
export function validate({ monthly, start, end, workDays, offDays }: SalaryInput): string | null {
  if (!Number.isFinite(monthly) || monthly <= 0) return "월급을 넣어 주세요.";
  if (monthly > MAX_MONTHLY) return "월급은 100억 원까지 넣을 수 있어요. 축하드려요.";
  if (parseTime(start) === null || parseTime(end) === null) return "출근과 퇴근 시각을 넣어 주세요.";
  if (start === end) return "출근과 퇴근 시각이 같아요.";
  if (!Number.isInteger(workDays) || workDays < 1 || workDays > 31) return "한 달 근무일은 1~31 사이로 넣어 주세요.";
  if (offDays.length > 6) return "일주일 내내 쉬는 날이에요. 부럽지만 일하는 날이 하루는 있어야 해요.";
  return null;
}

/** 한 달을 평균 4.345주로 보고 버린다. */
export const suggestWorkDays = (offDays: readonly number[]): number => Math.floor((7 - offDays.length) * 4.345);

const pad = (value: number) => String(value).padStart(2, "0");

/** 기기 시계의 날짜 */
export const localDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** 기기 시계로 자정부터의 초 */
const secondsOfDay = (date: Date): number =>
  date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;

/**
 * 근무는 출근하는 날에 속한다. 야간 근무는 자정이 지나도 이어지고, 아침에 퇴근하면 다음 출근(쉬는 날이면 자정)까지
 * 그 근무의 총액을 보여 준다.
 */
export function earningsAt(input: SalaryInput, now: Date, override?: DayOverride | null): Earnings {
  const start = parseTime(input.start)!;
  const end = parseTime(input.end)!;
  const overnight = end <= start;
  const length = end - start + (overnight ? DAY : 0);
  const daily = input.monthly / input.workDays;
  const seconds = secondsOfDay(now);

  const worksOn = (date: Date) =>
    override?.date === localDate(date) ? override.work : !input.offDays.includes(date.getDay());
  const today = worksOn(now);
  const yesterday = worksOn(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));

  const at = (phase: Phase, worked: number, secondsLeft: number, fromYesterday = false): Earnings => ({
    phase,
    progress: worked / length,
    earned: daily * (worked / length),
    daily,
    perSecond: daily / length,
    secondsLeft,
    fromYesterday,
  });

  if (overnight && yesterday && seconds < end) return at("working", seconds + DAY - start, end - seconds, true);
  if (today && seconds >= start) {
    const worked = seconds - start;
    return worked < length ? at("working", worked, length - worked) : at("done", length, 0);
  }
  if (overnight && yesterday) return at("done", length, 0, true);
  return today ? at("before", 0, start - seconds) : at("off", 0, 0);
}

export const formatWon = (value: number) => `${Math.floor(value).toLocaleString("ko-KR")}원`;

/** 금액을 가렸을 때 숫자 자리에 놓는 표시. 자릿수가 드러나지 않게 길이를 늘 같게 한다. */
export const MASK = "●●●●●";
export const MASKED_WON = `${MASK}원`;

/** 금액 가리기 저장값 읽기 */
export const parseHidden = (data: unknown): boolean | null => (typeof data === "boolean" ? data : null);

/** 남은 시간은 올림한다. 0초로 보이는데 아직 근무 중인 일이 없다. */
export function formatDuration(value: number): string {
  const total = Math.ceil(value);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${hours}시간 ${pad(minutes)}분 ${pad(seconds)}초`;
  return minutes > 0 ? `${minutes}분 ${pad(seconds)}초` : `${seconds}초`;
}

/** 저장값 읽기. 잘못된 값이면 null */
export function parseSaved(data: unknown): SalaryInput | null {
  if (typeof data !== "object" || data === null) return null;
  const { monthly, start, end, workDays, offDays } = data as Partial<SalaryInput>;
  const input = {
    monthly: Number(monthly),
    start: String(start),
    end: String(end),
    workDays: Number(workDays),
    offDays: Array.isArray(offDays)
      ? [...new Set(offDays.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))].sort()
      : [...DEFAULT_OFF_DAYS],
  };
  return validate(input) === null ? input : null;
}
