import assert from "node:assert/strict";
import { test } from "vitest";
import { indexAt, labelFlipped, rotationFor } from "./wheel.ts";

test("원판은 정해진 칸에서 멈추고, 이어 돌려도 앞으로만 돈다", () => {
  for (let count = 1; count <= 50; count += 1) {
    let rotation = 0;
    for (let spin = 0; spin < 8; spin += 1) {
      const index = (spin * 7 + 3) % count;
      const next = rotationFor(rotation, index, count, 5);
      assert.ok(next >= rotation + 5 * 360);
      assert.ok(next < rotation + 6 * 360);
      assert.equal(indexAt(next, count), index);
      rotation = next;
    }
  }
});

test("원판 왼쪽 절반에 온 칸만 글자를 뒤집는다", () => {
  assert.equal(labelFlipped(90, 0), false); // 3시
  assert.equal(labelFlipped(270, 0), true); // 9시
  assert.equal(labelFlipped(90, 180), true); // 돌아서 9시로 감
  assert.equal(labelFlipped(270, 180 + 360 * 5), false); // 여러 바퀴 돈 뒤 3시
  assert.equal(labelFlipped(30, -60), true); // 음수 회전
});
