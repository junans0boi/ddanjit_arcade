import assert from "node:assert/strict";
import { test } from "vitest";
import { type Db, openDb } from "../server/db.ts";
import { apiHandler } from "../server/http.ts";
import { addVote, DAILY_VOTES_PER_IP, getResult, postVote } from "./server.ts";

// KST 2026-12-28 23:59:59 / 2026-12-29 00:00:00
const before = new Date("2026-12-28T14:59:59Z");
const after = new Date("2026-12-28T15:00:00Z");
const DAY = "2026-12-28";

const vote = (db: Db, body: unknown, now = before) =>
  apiHandler((request) => postVote(request, { db, now }))(
    new Request("http://localhost/api/nunchi", {
      method: "POST",
      headers: { "content-type": "application/json", "x-real-ip": "203.0.113.7" },
      body: JSON.stringify(body),
    }),
    undefined,
  );
const result = (db: Db, day: string, now = after) =>
  apiHandler((request) => getResult(request, { db, now }))(
    new Request(`http://localhost/api/nunchi?day=${day}`),
    undefined,
  );
const fill = (db: Db, choice: "a" | "b", guess: "a" | "b", count: number) => {
  for (let i = 0; i < count; i++) addVote(db, DAY, choice, guess);
};

test("자정까지는 받고 결과를 감추며, 자정이 지나면 반대가 된다", async () => {
  const db = openDb(":memory:");
  const body = { day: DAY, choice: "a", guess: "b" };
  assert.equal((await vote(db, body)).status, 200);
  assert.equal((await result(db, DAY, before)).status, 403);

  const late = await vote(db, body, after);
  assert.equal(late.status, 409);
  assert.equal((await late.json()).error.code, "wrong_day");
  assert.equal((await result(db, DAY)).status, 200);
  assert.equal(db.prepare("SELECT SUM(count) AS n FROM nunchi_votes").get()?.n, 1);
});

test("어제와 내일 투표는 거절한다", async () => {
  const db = openDb(":memory:");
  for (const day of ["2026-12-27", "2026-12-29"]) {
    assert.equal((await vote(db, { day, choice: "a", guess: "a" })).status, 409);
  }
});

test("잘못된 값은 400이고 몫을 쓰지 않는다", async () => {
  const db = openDb(":memory:");
  const good = { day: DAY, choice: "a", guess: "a" };
  for (const body of [{}, [], { ...good, day: "2026-02-30" }, { ...good, choice: "c" }, { ...good, guess: 1 }]) {
    assert.equal((await vote(db, body)).status, 400);
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table'").get()?.n, 0);
  for (const day of ["", "x", "2026-02-30"]) assert.equal((await result(db, day)).status, 400);
});

test("29명이면 숫자를 하나도 주지 않고 30명부터 준다", async () => {
  const db = openDb(":memory:");
  fill(db, "a", "a", 12);
  fill(db, "a", "b", 7);
  fill(db, "b", "b", 10);
  assert.deepEqual(await (await result(db, DAY)).json(), { enough: false });
  fill(db, "b", "a", 1);
  const response = await result(db, DAY);
  assert.deepEqual(await response.json(), { enough: true, a: 19, b: 11, guessA: 13 });
  assert.match(response.headers.get("cache-control") ?? "", /max-age=86400/);
});

test("동률은 숫자 그대로 준다", async () => {
  const db = openDb(":memory:");
  fill(db, "a", "a", 15);
  fill(db, "b", "a", 15);
  assert.deepEqual(await (await result(db, DAY)).json(), { enough: true, a: 15, b: 15, guessA: 30 });
});

test("아무도 답하지 않은 날", async () => {
  assert.deepEqual(await (await result(openDb(":memory:"), "2020-01-01")).json(), { enough: false });
});

test("IP 상한을 넘으면 429이고 개수가 늘지 않는다", async () => {
  const db = openDb(":memory:");
  const body = { day: DAY, choice: "b", guess: "a" };
  for (let i = 0; i < DAILY_VOTES_PER_IP; i++) assert.equal((await vote(db, body)).status, 200);
  assert.equal((await vote(db, body)).status, 429);
  assert.equal(db.prepare("SELECT SUM(count) AS n FROM nunchi_votes").get()?.n, DAILY_VOTES_PER_IP);
});

test("표에는 날짜, 선택, 예측, 개수만 있다", async () => {
  const db = openDb(":memory:");
  await vote(db, { day: DAY, choice: "b", guess: "a", name: "x" });
  assert.deepEqual({ ...db.prepare("SELECT * FROM nunchi_votes").get() }, { day: DAY, choice: "b", guess: "a", count: 1 });
});
