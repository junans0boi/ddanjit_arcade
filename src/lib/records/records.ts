/**
 * 내 기록: 게임별 누적 기록. 순수 로직만 둔다. 이 브라우저에만 남는다.
 *
 * 칼퇴는 최근 30판, 눈치는 최근 14일만 저장하므로 거기서 세면 오래된 날이 지워질 때 횟수가 줄어든다.
 * 그래서 각 게임의 저장값을 고치지 않고, 읽을 때마다 날짜별 결과를 이 장부에 옮겨 적는다.
 * 한 번 적힌 날은 원래 저장값에서 지워져도 남는다. 날짜가 열쇠라 같은 날을 두 번 세지 않는다.
 * 하루에 수십 바이트라 몇 해를 써도 수십 KB다.
 */
import type { Attendance } from "../attendance/attendance.ts";
import { monthCount } from "../attendance/attendance.ts";
import type { gradeOf } from "../kaltoe/result.ts";
import { isDate } from "../time.ts";
import { type Rank, rankOf } from "../typing/rank.ts";

export const RECORDS_KEY = "ddanjit:records";

export type Grade = ReturnType<typeof gradeOf>;
/** 좋은 등급부터. "칼퇴"는 최단 걸음으로 나간 판이다. */
export const GRADES: readonly Grade[] = ["칼퇴", "정시 퇴근", "눈치 퇴근", "야근 확정"];

export interface KaltoeEntry {
  /** 그 판에서 가장 적게 걸은 걸음 */
  steps: number;
  grade: Grade;
}

export interface TypingBest {
  cpm: number;
  accuracy: number;
}

export interface Ledger {
  /** 나간 판. KST 날짜별 */
  kaltoe: Record<string, KaltoeEntry>;
  /** 결과가 나온 눈치. 다수를 맞혔으면 true. 동률과 사람이 적어 접은 날은 적지 않는다. */
  nunchi: Record<string, boolean>;
  /** 최고 타수를 낸 판. 직급을 다시 보여 주려면 정확도가 있어야 한다. */
  typing: TypingBest | null;
}

export const EMPTY_LEDGER: Ledger = { kaltoe: {}, nunchi: {}, typing: null };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isGrade = (value: unknown): value is Grade => GRADES.some((grade) => grade === value);

/** 저장값 읽기. 모르는 모양이면 null, 일부만 깨졌으면 그 부분만 버린다. */
export function parseLedger(data: unknown): Ledger | null {
  if (!isObject(data)) return null;
  const { kaltoe, nunchi, typing } = data;
  return {
    kaltoe: Object.fromEntries(
      Object.entries(isObject(kaltoe) ? kaltoe : {}).flatMap(([date, entry]) =>
        isDate(date) && isObject(entry) && isCount(entry.steps) && isGrade(entry.grade)
          ? [[date, { steps: entry.steps, grade: entry.grade }]]
          : [],
      ),
    ),
    nunchi: Object.fromEntries(
      Object.entries(isObject(nunchi) ? nunchi : {}).filter(([day, hit]) => isDate(day) && typeof hit === "boolean"),
    ) as Record<string, boolean>,
    typing:
      isObject(typing) && isCount(typing.cpm) && isCount(typing.accuracy) && typing.accuracy <= 100
        ? { cpm: typing.cpm, accuracy: typing.accuracy }
        : null,
  };
}

/** 칼퇴 저장값에서 이 장부가 보는 부분. 이전 판의 저장값도 이 모양이면 읽는다. */
export type KaltoeDays = Record<string, { best: { steps: number } | null }>;

/**
 * 칼퇴에서 나간 판을 옮겨 적는다. 같은 판을 더 적은 걸음으로 다시 나갔을 때만 고친다.
 * gradeFor는 그 날짜 판의 최단 걸음과 견줘 등급을 준다. 새로 적을 날에만 부른다.
 * 바뀐 것이 없으면 받은 장부를 그대로 돌려준다.
 */
export function mergeKaltoe(ledger: Ledger, days: KaltoeDays, gradeFor: (date: string, steps: number) => Grade): Ledger {
  const fresh = Object.entries(days).flatMap(([date, { best }]) => {
    const old = ledger.kaltoe[date];
    return best && (!old || best.steps < old.steps) ? [[date, { steps: best.steps, grade: gradeFor(date, best.steps) }]] : [];
  });
  return fresh.length > 0 ? { ...ledger, kaltoe: { ...ledger.kaltoe, ...Object.fromEntries(fresh) } } : ledger;
}

/** 결과가 나온 눈치를 옮겨 적는다. outcome이 hit, miss인 날만 센다. 바뀐 것이 없으면 받은 장부를 그대로 돌려준다. */
export function mergeNunchi(ledger: Ledger, history: readonly { answer: { day: string }; outcome: string }[]): Ledger {
  const fresh = history.flatMap(({ answer: { day }, outcome }) =>
    (outcome === "hit" || outcome === "miss") && ledger.nunchi[day] !== (outcome === "hit") ? [[day, outcome === "hit"]] : [],
  );
  return fresh.length > 0 ? { ...ledger, nunchi: { ...ledger.nunchi, ...Object.fromEntries(fresh) } } : ledger;
}

/** 타자 최고 기록을 낸 판의 타수와 정확도를 적는다. 더 느린 판은 적지 않는다. */
export const withTyping = (ledger: Ledger, score: TypingBest): Ledger =>
  ledger.typing && ledger.typing.cpm >= score.cpm ? ledger : { ...ledger, typing: score };

export interface Summary {
  /** 도장을 받은 날 수 */
  days: { month: number; total: number };
  kaltoe: { out: number; grades: { grade: Grade; count: number }[] } | null;
  nunchi: { hits: number; total: number } | null;
  /** rank는 그 판의 정확도를 알 때만 있다. 이 칸이 생기기 전의 최고 기록은 타수만 남아 있다. */
  typing: { cpm: number; rank: Rank | null } | null;
}

/** 화면에 보일 값. 기록이 없는 게임은 null */
export function summarize(ledger: Ledger, attendance: Pick<Attendance, "dates" | "best">, today: string): Summary {
  const entries = Object.values(ledger.kaltoe);
  const answers = Object.values(ledger.nunchi);
  const cpm = Math.max(attendance.best.typing ?? 0, ledger.typing?.cpm ?? 0);
  return {
    days: { month: monthCount(attendance.dates, today), total: attendance.dates.length },
    kaltoe:
      entries.length > 0
        ? {
            out: entries.length,
            grades: GRADES.map((grade) => ({ grade, count: entries.filter((entry) => entry.grade === grade).length })),
          }
        : null,
    nunchi: answers.length > 0 ? { hits: answers.filter(Boolean).length, total: answers.length } : null,
    typing: cpm > 0 ? { cpm, rank: ledger.typing?.cpm === cpm ? rankOf(ledger.typing) : null } : null,
  };
}

/** 보여 줄 것이 하나도 없는가 */
export const isEmpty = ({ days, kaltoe, nunchi, typing }: Summary): boolean =>
  days.total === 0 && !kaltoe && !nunchi && !typing;
