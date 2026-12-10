import assert from "node:assert/strict";
import { test } from "vitest";
import {
  addDays,
  complete,
  EMPTY_STATE,
  parseState,
  questsFor,
  record,
  streak,
  weekOf,
} from "./quest.ts";

const OPEN = ["liar", "typing", "wordchain", "players", "salary", "lunch", "ladder"];

test("퀘스트는 하루 3개, 열린 혼자용 콘텐츠에서만 고른다", () => {
  for (const day of ["2026-12-09", "2026-12-10", "2027-01-01"]) {
    const quests = questsFor(day, OPEN);
    assert.equal(quests.length, 3);
    assert.equal(new Set(quests).size, 3);
    for (const slug of quests) assert.ok(!["liar", "lunch", "quiz"].includes(slug));
  }
});

test("같은 날은 같은 퀘스트, 날마다 바뀐다", () => {
  assert.deepEqual(questsFor("2026-12-09", OPEN), questsFor("2026-12-09", OPEN));
  const days = Array.from({ length: 14 }, (_, i) => questsFor(addDays("2026-12-09", i), OPEN).join());
  assert.ok(new Set(days).size > 3);
});

test("오늘의 문제가 열리면 늘 첫 퀘스트", () => {
  assert.equal(questsFor("2026-12-09", [...OPEN, "quiz"])[0], "quiz");
});

test("세 개를 채우면 그 판에서 한 번만 도장을 찍는다", () => {
  const today = "2026-12-09";
  const quests = ["typing", "wordchain", "players"];
  let result = complete(EMPTY_STATE, "typing", today, quests);
  assert.deepEqual([result.progressed, result.stamped], [true, false]);
  result = complete(result.state, "typing", today, quests);
  assert.equal(result.progressed, false);
  result = complete(result.state, "ladder", today, quests);
  assert.equal(result.progressed, false);
  result = complete(result.state, "wordchain", today, quests);
  result = complete(result.state, "players", today, quests);
  assert.deepEqual([result.progressed, result.stamped], [true, true]);
  assert.deepEqual(result.state.stamps, [today]);
});

test("날짜가 바뀌면 오늘 목록은 비고 도장은 남는다", () => {
  const state = { ...EMPTY_STATE, day: "2026-12-08", done: ["typing"], stamps: ["2026-12-08"] };
  const result = complete(state, "salary", "2026-12-09", ["salary", "typing", "ladder"]);
  assert.deepEqual(result.state.done, ["salary"]);
  assert.deepEqual(result.state.stamps, ["2026-12-08"]);
});

test("연속 일수는 오늘 또는 어제부터 거꾸로 센다", () => {
  const stamps = ["2026-12-05", "2026-12-07", "2026-12-08"];
  assert.equal(streak(stamps, "2026-12-09"), 2);
  assert.equal(streak([...stamps, "2026-12-09"], "2026-12-09"), 3);
  assert.equal(streak(stamps, "2026-12-10"), 0);
});

test("주는 월요일부터 일요일", () => {
  // 2026-12-09는 수요일
  const week = weekOf("2026-12-09");
  assert.equal(week[0], "2026-12-07");
  assert.equal(week[6], "2026-12-13");
  assert.equal(weekOf("2026-12-13")[0], "2026-12-07");
  assert.equal(weekOf("2026-12-14")[0], "2026-12-14");
});

test("기록은 최고값 또는 누적", () => {
  let state = record(EMPTY_STATE, "typing", 300, "best");
  state = record(state, "typing", 250, "best");
  state = record(state, "players", 1, "add");
  state = record(state, "players", 1, "add");
  assert.deepEqual(state.records, { typing: 300, players: 2 });
});

test("깨진 저장값은 빈 상태로 읽는다", () => {
  assert.deepEqual(parseState("{"), EMPTY_STATE);
  assert.deepEqual(parseState('"x"'), EMPTY_STATE);
  const state = parseState(
    JSON.stringify({ day: "bad", done: ["a", "a"], stamps: ["2026-12-09", "x"], records: { typing: -1, players: 3 } }),
  );
  assert.deepEqual(state, { day: "", done: ["a"], stamps: ["2026-12-09"], records: { players: 3 } });
});
