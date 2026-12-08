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
}

export type Phase = "before" | "working" | "done";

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
}

export const MAX_MONTHLY = 10_000_000_000;
const DAY = 24 * 60 * 60;

/** "09:30" → 자정부터의 초. 형식이 틀리면 null */
export function parseTime(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 : null;
}

/** 입력이 잘못되면 사용자에게 보여 줄 문장, 맞으면 null */
export function validate({ monthly, start, end, workDays }: SalaryInput): string | null {
  if (!Number.isFinite(monthly) || monthly <= 0) return "월급을 입력해 주세요.";
  if (monthly > MAX_MONTHLY) return "월급은 100억 원까지 입력할 수 있어요.";
  if (parseTime(start) === null || parseTime(end) === null) return "출근과 퇴근 시각을 입력해 주세요.";
  if (start === end) return "출근과 퇴근 시각이 같아요.";
  if (!Number.isInteger(workDays) || workDays < 1 || workDays > 31) return "월 근무일은 1~31 사이로 입력해 주세요.";
  return null;
}

/**
 * now는 자정부터의 초(소수 가능).
 * 야간 근무는 자정이 지나도 이어지고, 아침에 퇴근한 뒤에는 다음 출근까지 하루 몫을 보여 준다.
 */
export function earningsAt(input: SalaryInput, now: number): Earnings {
  const start = parseTime(input.start)!;
  const end = parseTime(input.end)!;
  const length = (end - start + DAY) % DAY;
  const daily = input.monthly / input.workDays;
  const sinceStart = (now - start + DAY) % DAY;

  let phase: Phase;
  if (sinceStart < length) phase = "working";
  else if (start < end) phase = now < start ? "before" : "done";
  else phase = "done";

  const progress = phase === "working" ? sinceStart / length : phase === "done" ? 1 : 0;
  return { phase, progress, daily, earned: daily * progress, perSecond: daily / length };
}

/** 기기 시각의 자정부터의 초 */
export function secondsOfDay(date: Date): number {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000;
}

export const formatWon = (value: number) => `₩${Math.floor(value).toLocaleString("ko-KR")}`;

/** 저장해 둔 글을 읽는다. 깨졌거나 잘못된 값이면 null */
export function parseSaved(raw: string): SalaryInput | null {
  try {
    const data = JSON.parse(raw) as Partial<SalaryInput> | null;
    if (!data) return null;
    const input = {
      monthly: Number(data.monthly),
      start: String(data.start),
      end: String(data.end),
      workDays: Number(data.workDays),
    };
    return validate(input) === null ? input : null;
  } catch {
    return null;
  }
}
