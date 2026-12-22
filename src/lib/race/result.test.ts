import assert from "node:assert/strict";
import { test } from "vitest";
import { shareText } from "./result.ts";

test("공유 글은 뽑힌 사람을 먼저 쓰고 네 줄을 넘지 않는다", () => {
  assert.equal(
    shareText(["민수", "지현", "도윤"], [2, 0, 1], "last"),
    "[딴짓오락실] 퇴근 레이스 3명\n꼴찌, 오늘 당번은 지현\n1등 도윤 · 2등 민수 · 3등 지현",
  );
  assert.match(shareText(["민수", "지현"], [1, 0], "first"), /\n오늘의 1등은 지현\n/);
});
