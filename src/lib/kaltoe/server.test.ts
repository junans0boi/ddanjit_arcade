import assert from "node:assert/strict";
import { test } from "vitest";
import { type Db, openDb } from "../server/db.ts";
import { apiHandler } from "../server/http.ts";
import { addExit, DAILY_EXITS_PER_IP, getTally, postExit } from "./server.ts";
import type { GradeCode } from "./tally.ts";

// KST 2026-12-28 23:59:59 / 2026-12-29 00:00:00
const before = new Date("2026-12-28T14:59:59Z");
const after = new Date("2026-12-28T15:00:00Z");
const DAY = "2026-12-28";

const exit = (db: Db, body: unknown, now = before) =>
  apiHandler((request) => postExit(request, { db, now }))(
    new Request("http://localhost/api/kaltoe", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "203.0.113.7" },
      body: JSON.stringify(body),
    }),
    undefined,
  );
const tally = (db: Db, day: string, now = before) =>
  apiHandler((request) => getTally(request, { db, now }))(
    new Request(`http://localhost/api/kaltoe?day=${day}`),
    undefined,
  );
const fill = (db: Db, grade: GradeCode, count: number) => {
  for (let i = 0; i < count; i++) addExit(db, DAY, grade);
};

test("오늘 판만 받고, 자정이 지나면 거절한다", async () => {
  const db = openDb(":memory:");
  const body = { day: DAY, grade: "ontime" };
  assert.equal((await exit(db, body)).status, 200);

  const late = await exit(db, body, after);
  assert.equal(late.status, 409);
  assert.equal((await late.json()).error.code, "wrong_day");
  for (const day of ["2026-12-27", "2026-12-29"]) assert.equal((await exit(db, { day, grade: "sharp" })).status, 409);
  assert.equal(db.prepare("SELECT SUM(count) AS n FROM kaltoe_exits").get()?.n, 1);
});

test("맛보기 판 날짜도 그날이면 받는다", async () => {
  const db = openDb(":memory:");
  const response = await exit(db, { day: "2026-12-23", grade: "late" }, new Date("2026-12-23T03:00:00Z"));
  assert.equal(response.status, 200);
});

test("잘못된 값은 400이고 몫을 쓰지 않는다", async () => {
  const db = openDb(":memory:");
  const good = { day: DAY, grade: "sharp" };
  for (const body of [{}, [], { ...good, day: "2026-02-30" }, { ...good, grade: "칼퇴" }, { ...good, grade: 1 }, { day: DAY }]) {
    assert.equal((await exit(db, body)).status, 400);
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table'").get()?.n, 0);
  for (const day of ["", "x", "2026-02-30"]) assert.equal((await tally(db, day)).status, 400);
});

test("9명이면 숫자를 하나도 주지 않고 10명부터 준다", async () => {
  const db = openDb(":memory:");
  fill(db, "sharp", 2);
  fill(db, "ontime", 4);
  fill(db, "late", 3);
  assert.deepEqual(await (await tally(db, DAY)).json(), { enough: false });
  assert.deepEqual(await (await exit(db, { day: DAY, grade: "wary" })).json(), {
    enough: true,
    sharp: 2,
    ontime: 4,
    wary: 1,
    late: 3,
  });
  assert.deepEqual(await (await tally(db, DAY)).json(), { enough: true, sharp: 2, ontime: 4, wary: 1, late: 3 });
});

test("오늘 것은 바로 주고 짧게, 지난 날은 길게 캐시한다. 내일 것은 주지 않는다", async () => {
  const db = openDb(":memory:");
  fill(db, "sharp", 10);
  const today = await tally(db, DAY, before);
  assert.equal(today.status, 200);
  assert.equal(today.headers.get("cache-control"), "public, max-age=60");
  assert.match((await tally(db, DAY, after)).headers.get("cache-control") ?? "", /max-age=86400, immutable/);
  assert.equal((await tally(db, "2026-12-29", before)).status, 403);
  assert.equal((await exit(db, { day: DAY, grade: "sharp" })).headers.get("cache-control"), "no-store");
});

test("아무도 나가지 않은 날", async () => {
  assert.deepEqual(await (await tally(openDb(":memory:"), "2020-01-01")).json(), { enough: false });
});

test("IP 상한을 넘으면 429이고 개수가 늘지 않는다", async () => {
  const db = openDb(":memory:");
  const body = { day: DAY, grade: "late" };
  for (let i = 0; i < DAILY_EXITS_PER_IP; i++) assert.equal((await exit(db, body)).status, 200);
  assert.equal((await exit(db, body)).status, 429);
  assert.equal(db.prepare("SELECT SUM(count) AS n FROM kaltoe_exits").get()?.n, DAILY_EXITS_PER_IP);
});

test("표에는 날짜, 등급, 개수만 있다", async () => {
  const db = openDb(":memory:");
  await exit(db, { day: DAY, grade: "wary", steps: 17, moves: "uurrd", name: "x" });
  assert.deepEqual({ ...db.prepare("SELECT * FROM kaltoe_exits").get() }, { day: DAY, grade: "wary", count: 1 });
  const columns = db.prepare("PRAGMA table_info(kaltoe_exits)").all().map((column) => column.name);
  assert.deepEqual(columns, ["day", "grade", "count"]);
});
