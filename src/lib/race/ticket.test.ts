import assert from "node:assert/strict";
import { test } from "vitest";
import { MAX_RUNNERS } from "./roster.ts";
import { drawTicket, parseTicket, raceOf, type Ticket, whenText } from "./ticket.ts";

test("같은 표로는 순위도, 길에서 생기는 일도 똑같은 경주가 나온다", () => {
  for (const count of [2, 8, 13, MAX_RUNNERS]) {
    for (const mode of ["last", "first"] as const) {
      const ticket = drawTicket(count, mode, 1_700_000_000_000);
      const first = raceOf(ticket);
      // 저장했다가 꺼낸 표로도 같다.
      const again = raceOf(parseTicket(JSON.parse(JSON.stringify(ticket)), count) as Ticket);
      assert.deepEqual(again, first, `${count}명 ${mode}`);
      assert.deepEqual(first.order, ticket.order);
      assert.equal(first.picked, mode === "last" ? ticket.order.at(-1) : ticket.order[0]);
    }
  }
});

test("표가 다르면 같은 순위라도 전개가 다르다", () => {
  const ticket: Ticket = { mode: "last", order: [3, 1, 0, 2, 4], seed: 11, at: 0 };
  const other = raceOf({ ...ticket, seed: 12 });
  assert.deepEqual(other.order, ticket.order);
  assert.notDeepEqual(other.finish, raceOf(ticket).finish);
});

test("망가진 표는 버린다", () => {
  const good = { mode: "first", order: [1, 0, 2], seed: 7, at: 5 };
  assert.deepEqual(parseTicket(good, 3), good);
  assert.equal(parseTicket(good, 4), null, "명단과 인원이 다르다");
  assert.equal(parseTicket({ ...good, order: [1, 1, 2] }, 3), null, "같은 사람이 두 번");
  assert.equal(parseTicket({ ...good, order: [1, 0, 3] }, 3), null, "없는 사람");
  assert.equal(parseTicket({ ...good, order: [1, 0, 1.5] }, 3), null);
  assert.equal(parseTicket({ ...good, mode: "x" }, 3), null);
  assert.equal(parseTicket({ ...good, seed: -1 }, 3), null);
  assert.equal(parseTicket({ ...good, seed: 2 ** 32 }, 3), null);
  assert.equal(parseTicket({ ...good, at: "어제" }, 3), null);
  assert.equal(parseTicket(null, 3), null);
});

test("달린 때는 오늘이면 시각만, 아니면 날짜까지 적는다", () => {
  const ran = new Date(2026, 11, 23, 14, 5).getTime();
  assert.equal(whenText(ran, new Date(2026, 11, 23, 18, 0).getTime()), "오늘 14:05");
  assert.equal(whenText(ran, new Date(2026, 11, 24, 9, 0).getTime()), "12월 23일 14:05");
  assert.equal(whenText(ran, new Date(2027, 11, 23, 9, 0).getTime()), "12월 23일 14:05");
});
