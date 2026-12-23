/** 등급과 "남들은 어땠나" 집계의 규칙. 서버와 화면이 함께 쓰는 순수 로직만 둔다. */

/** 좋은 등급부터. 서버에는 이 코드만 간다. */
export const GRADE_CODES = ["sharp", "ontime", "wary", "late"] as const;
export type GradeCode = (typeof GRADE_CODES)[number];

export const GRADE_LABEL = {
  sharp: "칼퇴",
  ontime: "정시 퇴근",
  wary: "눈치 퇴근",
  late: "야근 확정",
} as const satisfies Record<GradeCode, string>;

export const isGradeCode = (value: unknown): value is GradeCode => GRADE_CODES.includes(value as GradeCode);

/** 최단보다 몇 걸음 더 걸었는가로 정한다. */
export function gradeCodeOf(steps: number, best: number): GradeCode {
  const extra = steps - best;
  if (extra <= 0) return "sharp";
  if (extra <= 2) return "ontime";
  return extra <= 5 ? "wary" : "late";
}

/** 나간 사람이 이보다 적은 판은 분포를 보여 주지 않는다. 눈치와 같은 기준이다(D28). */
export const MIN_EXITS = 10;

/** 하루 집계. 등급별로 그 판을 처음 나간 사람 수 */
export type Tally = { enough: false } | ({ enough: true } & Record<GradeCode, number>);
export type OpenTally = Extract<Tally, { enough: true }>;

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

export const totalOf = (tally: OpenTally): number => GRADE_CODES.reduce((sum, code) => sum + tally[code], 0);

/** 서버 응답을 읽는다. 앞뒤가 맞지 않으면 null */
export function parseTally(data: unknown): Tally | null {
  if (typeof data !== "object" || data === null) return null;
  const record = data as Record<string, unknown>;
  if (record.enough === false) return { enough: false };
  if (record.enough !== true) return null;
  const counts = GRADE_CODES.map((code) => record[code]);
  if (!counts.every(isCount)) return null;
  const [sharp, ontime, wary, late] = counts;
  const tally: OpenTally = { enough: true, sharp, ontime, wary, late };
  return totalOf(tally) >= MIN_EXITS ? tally : null;
}

/** 그 등급이 차지하는 비율(반올림). 넷을 더하면 100이 아닐 수 있어 칸에는 사람 수를 적는다. */
export const percentOf = (tally: OpenTally, code: GradeCode): number => Math.round((tally[code] / totalOf(tally)) * 100);

/** 결과 화면의 한 줄. 예: "오늘 나간 24명 중 칼퇴 25%" */
export const tallyLine = (tally: OpenTally, isToday: boolean): string =>
  `${isToday ? "오늘" : "이날"} 나간 ${totalOf(tally).toLocaleString("ko-KR")}명 중 칼퇴 ${percentOf(tally, "sharp")}%`;
