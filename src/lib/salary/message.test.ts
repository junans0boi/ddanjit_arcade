import assert from "node:assert/strict";
import { test } from "vitest";
import { earningsAt, parseTime, type SalaryInput } from "./earnings.ts";
import { farewellOf, FAREWELLS, maskShareText, shareOf } from "./message.ts";

const input: SalaryInput = { monthly: 3_210_000, start: "09:00", end: "18:00", workDays: 20, offDays: [0, 6], lunch: null };
const shareAt = (day: number, time: string, withAmount: boolean) =>
  shareOf(earningsAt(input, new Date(2026, 11, day, 0, 0, parseTime(time)!)), withAmount);

test("금액을 고르지 않으면 글과 카드 어디에도 돈을 짐작할 값이 없다", () => {
  for (const [day, time] of [[22, "08:00"], [22, "13:30"], [22, "19:00"], [26, "12:00"]] as const) {
    const { text, card } = shareAt(day, time, false);
    assert.doesNotMatch(`${text}${JSON.stringify(card)}`, /원|잔|줄|마리|,\d{3}/, time);
  }
});

test("고르면 번 돈만 넣고 월급은 넣지 않는다", () => {
  const { text, card } = shareAt(22, "13:30", true);
  assert.match(text, /80,250원/);
  assert.match(card.title, /80,250원/);
  assert.doesNotMatch(text + JSON.stringify(card), /3,?210,?000|월급은|321/);
});

test("마무리 한마디는 날마다 바뀌고 같은 날에는 같다", () => {
  assert.equal(farewellOf("2026-12-22"), farewellOf("2026-12-22"));
  const week = ["21", "22", "23", "24", "25"].map((day) => farewellOf(`2026-12-${day}`));
  assert.equal(new Set(week).size, 5);
  assert.equal(new Set(FAREWELLS).size, FAREWELLS.length);
});

test("금액을 가리면 화면에 보이는 공유 글에서도 번 돈이 빠진다", () => {
  const earnings = earningsAt(input, new Date(2026, 11, 22, 0, 0, parseTime("13:30")!));
  const shown = maskShareText(shareOf(earnings, true).text, earnings);
  assert.match(shown, /오늘 번 돈 ●●●●●원/);
  assert.doesNotMatch(shown, /\d,\d{3}/);
  const plain = shareOf(earnings, false).text;
  assert.equal(maskShareText(plain, earnings), plain);
});
