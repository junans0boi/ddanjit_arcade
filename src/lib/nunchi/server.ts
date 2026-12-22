/** 눈치 집계: 날짜·선택·예측별 개수만 쌓는다. 누가 골랐는지는 남기지 않는다. */
import { type Db, ensureSchema, getDb, transaction } from "../server/db.ts";
import { ApiError, json, readJsonObject } from "../server/http.ts";
import { enforceIpLimit } from "../server/rate-limit.ts";
import { isDate, kstDate } from "../time.ts";
import { type DayResult, isSide, MIN_VOTERS, type Side } from "./nunchi.ts";

const DDL = `
  CREATE TABLE IF NOT EXISTS nunchi_votes (
    day TEXT NOT NULL,
    choice TEXT NOT NULL CHECK (choice IN ('a', 'b')),
    guess TEXT NOT NULL CHECK (guess IN ('a', 'b')),
    count INTEGER NOT NULL,
    PRIMARY KEY (day, choice, guess)
  ) WITHOUT ROWID;
`;

/** 회사와 통신사는 여러 사람이 IP 하나를 쓴다. 한 사람이 집계를 크게 흔드는 것만 막는다. */
export const DAILY_VOTES_PER_IP = 100;

export interface ServerOptions {
  db?: Db;
  now?: Date;
}

export function addVote(db: Db, day: string, choice: Side, guess: Side): void {
  ensureSchema(db, "nunchi", DDL);
  db.prepare(
    `INSERT INTO nunchi_votes (day, choice, guess, count) VALUES (?, ?, ?, 1)
     ON CONFLICT (day, choice, guess) DO UPDATE SET count = count + 1`,
  ).run(day, choice, guess);
}

export function readDay(db: Db, day: string): DayResult {
  ensureSchema(db, "nunchi", DDL);
  let a = 0;
  let b = 0;
  let guessA = 0;
  for (const row of db.prepare("SELECT choice, guess, count FROM nunchi_votes WHERE day = ?").all(day)) {
    const count = Number(row.count);
    if (row.choice === "a") a += count;
    else b += count;
    if (row.guess === "a") guessA += count;
  }
  return a + b < MIN_VOTERS ? { enough: false } : { enough: true, a, b, guessA };
}

export async function postVote(request: Request, { db = getDb(), now }: ServerOptions = {}): Promise<Response> {
  const { day, choice, guess } = await readJsonObject(request, 128);
  if (!isDate(day) || !isSide(choice) || !isSide(guess)) {
    throw new ApiError(400, "invalid_vote", "요청 형식이 올바르지 않아요.");
  }
  if (day !== kstDate(now)) throw new ApiError(409, "wrong_day", "오늘 질문에만 답할 수 있어요.");
  transaction(db, () => {
    enforceIpLimit(request, "nunchi:vote", DAILY_VOTES_PER_IP, { db, now });
    addVote(db, day, choice, guess);
  });
  return json({ ok: true });
}

export function getResult(request: Request, { db = getDb(), now }: ServerOptions = {}): Response {
  const day = new URL(request.url).searchParams.get("day");
  if (!isDate(day)) throw new ApiError(400, "invalid_day", "날짜가 올바르지 않아요.");
  if (day >= kstDate(now)) throw new ApiError(403, "not_yet", "결과는 다음 날 0시에 나와요.");
  // 지난 날에는 표가 더 들어오지 않으므로 오래 캐시해도 된다.
  return Response.json(readDay(db, day), { headers: { "Cache-Control": "public, max-age=86400, immutable" } });
}
