/** 칼퇴 집계: 날짜·등급별 개수만 쌓는다. 누가 보냈는지, 걸음 수, 경로는 남기지 않는다. */
import { type Db, ensureSchema, getDb, transaction } from "../server/db.ts";
import { ApiError, json, readJsonObject } from "../server/http.ts";
import { enforceIpLimit } from "../server/rate-limit.ts";
import { isDate, kstDate } from "../time.ts";
import { GRADE_CODES, type GradeCode, isGradeCode, MIN_EXITS, type Tally } from "./tally.ts";

const DDL = `
  CREATE TABLE IF NOT EXISTS kaltoe_exits (
    day TEXT NOT NULL,
    grade TEXT NOT NULL CHECK (grade IN (${GRADE_CODES.map((code) => `'${code}'`).join(", ")})),
    count INTEGER NOT NULL,
    PRIMARY KEY (day, grade)
  ) WITHOUT ROWID;
`;

/** 회사와 통신사는 여러 사람이 IP 하나를 쓴다. 한 사람이 집계를 크게 흔드는 것만 막는다. */
export const DAILY_EXITS_PER_IP = 100;

export interface ServerOptions {
  db?: Db;
  now?: Date;
}

export function addExit(db: Db, day: string, grade: GradeCode): void {
  ensureSchema(db, "kaltoe", DDL);
  db.prepare(
    `INSERT INTO kaltoe_exits (day, grade, count) VALUES (?, ?, 1)
     ON CONFLICT (day, grade) DO UPDATE SET count = count + 1`,
  ).run(day, grade);
}

export function readDay(db: Db, day: string): Tally {
  ensureSchema(db, "kaltoe", DDL);
  const counts: Record<GradeCode, number> = { sharp: 0, ontime: 0, wary: 0, late: 0 };
  let total = 0;
  for (const row of db.prepare("SELECT grade, count FROM kaltoe_exits WHERE day = ?").all(day)) {
    if (!isGradeCode(row.grade)) continue;
    counts[row.grade] = Number(row.count);
    total += counts[row.grade];
  }
  return total < MIN_EXITS ? { enough: false } : { enough: true, ...counts };
}

/** 오늘 판을 처음 나간 등급을 하나 더한다. 방금 더한 것까지 든 집계를 돌려줘 화면이 한 번만 묻게 한다. */
export async function postExit(request: Request, { db = getDb(), now }: ServerOptions = {}): Promise<Response> {
  const { day, grade } = await readJsonObject(request, 128);
  if (!isDate(day) || !isGradeCode(grade)) {
    throw new ApiError(400, "invalid_exit", "요청 형식이 올바르지 않아요.");
  }
  if (day !== kstDate(now)) throw new ApiError(409, "wrong_day", "오늘 판만 집계해요.");
  transaction(db, () => {
    enforceIpLimit(request, "kaltoe:exit", DAILY_EXITS_PER_IP, { db, now });
    addExit(db, day, grade);
  });
  return json(readDay(db, day));
}

/** 등급 분포는 풀이를 드러내지 않으므로 오늘 것도 바로 준다. */
export function getTally(request: Request, { db = getDb(), now }: ServerOptions = {}): Response {
  const day = new URL(request.url).searchParams.get("day");
  if (!isDate(day)) throw new ApiError(400, "invalid_day", "날짜가 올바르지 않아요.");
  const today = kstDate(now);
  if (day > today) throw new ApiError(403, "not_yet", "아직 나오지 않은 판이에요.");
  // 오늘은 계속 늘어나니 짧게, 지난 날은 더 들어오지 않으니 길게 캐시한다.
  const cache = day === today ? "public, max-age=60" : "public, max-age=86400, immutable";
  return Response.json(readDay(db, day), { headers: { "Cache-Control": cache } });
}
