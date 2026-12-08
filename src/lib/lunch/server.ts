/** API 라우트가 쓰는 연결. 서버 전용. */
import { type Db, getDb } from "../server/db.ts";
import { purgeExpired } from "./store.ts";

const shared = globalThis as typeof globalThis & { ddanjitLunchPurge?: NodeJS.Timeout };

/** 방 요청이 한 번이라도 오면, 그 뒤로는 요청이 없어도 한 시간마다 만료된 방을 지운다. */
export function lunchDb(): Db {
  shared.ddanjitLunchPurge ??= setInterval(() => {
    try {
      purgeExpired(getDb());
    } catch (error) {
      console.error(error);
    }
  }, 60 * 60 * 1000).unref();
  return getDb();
}
