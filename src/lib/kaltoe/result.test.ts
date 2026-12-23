import assert from "node:assert/strict";
import { test } from "vitest";
import { CAUGHT_LINES, caughtLine } from "../../content/kaltoe/lines.ts";
import { puzzleFor } from "./daily.ts";
import { describe } from "./describe.ts";
import { startOf } from "./puzzle.ts";
import { compare, gradeOf, parseChallenge, shareOf, stepBar } from "./result.ts";

test("등급은 최단과의 차이로 정한다", () => {
  const grades = [0, 1, 2, 3, 5, 6, 40].map((extra) => gradeOf(12 + extra, 12));
  assert.deepEqual(grades, ["칼퇴", "정시 퇴근", "정시 퇴근", "눈치 퇴근", "눈치 퇴근", "야근 확정", "야근 확정"]);
});

test("공유 글과 도전 링크", () => {
  const { text, url } = shareOf("2027-01-06", { steps: 14, caught: 1 }, 12);
  assert.equal(text, `[딴짓오락실] 칼퇴 12호\n■■■■■■■■■□ 14걸음 (최단 12)\n1번 들킴 “${caughtLine(12, 1)}”\n더 빨리 나갈 사람?`);
  assert.equal(
    shareOf("2027-01-06", { steps: 12, caught: 0 }, 12).text,
    "[딴짓오락실] 칼퇴 12호\n■■■■■■■■■■ 12걸음 (최단 12)\n한 번도 안 들킴\n이보다 빠른 길은 없어요. 비길 수는 있어요.",
  );
  assert.equal(url, "/kaltoe?d=12&s=14&c=1");
  assert.deepEqual(parseChallenge(url.slice(url.indexOf("?")), "2027-01-06"), { no: 12, steps: 14, caught: 1 });
  assert.equal(shareOf("2026-12-22", { steps: 14, caught: 0 }, 14).url, "/kaltoe");
});

test("막대는 늘 열 칸이고 최단일 때만 다 찬다", () => {
  assert.equal(stepBar(12, 12), "■■■■■■■■■■");
  assert.equal(stepBar(13, 12), "■■■■■■■■■□");
  assert.equal(stepBar(18, 12), "■■■■■■■□□□");
  assert.equal(stepBar(24, 12), "■■■■■□□□□□");
  assert.equal(stepBar(999, 12), "■□□□□□□□□□");
  for (let steps = 12; steps < 200; steps++) {
    const bar = stepBar(steps, 12);
    assert.equal(bar.length, 10);
    assert.equal(bar === "■".repeat(10), steps === 12);
    assert.match(bar, /^■+□*$/);
  }
});

test("이상한 도전 링크와 미래 판은 무시한다", () => {
  const today = "2027-01-06"; // 12호
  for (const search of [
    "",
    "?d=12",
    "?d=12&s=14",
    "?d=13&s=14&c=0",
    "?d=0&s=14&c=0",
    "?d=-1&s=14&c=0",
    "?d=12&s=0&c=0",
    "?d=12&s=1e1&c=0",
    "?d=12&s=14&c=-1",
    "?d=12&s=14.5&c=0",
    "?d=12&s=99999&c=0",
    "?d=<b>&s=14&c=0",
  ]) {
    assert.equal(parseChallenge(search, today), null, search);
  }
  assert.ok(parseChallenge("?d=12&s=14&c=0&utm_source=x", today));
});

test("친구와 비교: 걸음이 먼저, 같으면 들킨 횟수", () => {
  const friend = { steps: 14, caught: 1 };
  const result = (steps: number, caught: number) => compare({ steps, caught }, friend);
  assert.deepEqual(result(12, 9), { outcome: "win", text: "친구보다 2걸음 먼저 나갔어요" });
  assert.deepEqual(result(14, 0), { outcome: "win", text: "걸음은 같은데 1번 덜 들켰어요" });
  assert.deepEqual(result(14, 1), { outcome: "draw", text: "친구와 똑같이 나갔어요" });
  assert.deepEqual(result(14, 3), { outcome: "lose", text: "걸음은 같은데 2번 더 들켰어요" });
  assert.deepEqual(result(17, 0), { outcome: "lose", text: "친구가 3걸음 먼저 나갔어요" });
});

test("부장님 말은 12개 이상이고 짧고 이어서 겹치지 않는다", () => {
  assert.ok(new Set(CAUGHT_LINES).size >= 12);
  assert.ok(CAUGHT_LINES.every((line) => line.length <= 20));
  assert.equal(new Set(Array.from({ length: 12 }, (_, i) => caughtLine(-3, i))).size, 12);
});

test("판을 글로 읽어 준다", () => {
  const text = describe(startOf(puzzleFor("2026-12-28").puzzle));
  assert.match(text, /^0걸음\. 지금 8줄 \d칸\. 가방은 .+\. 문은 .+\. 부장님은 .+, 다음에 (위|아래)?.*봐요\./);
  assert.match(text, /가만히, 안전해요\.$/);
});
