import assert from "node:assert/strict";
import { test } from "vitest";
import { indexAt, rotationFor } from "./wheel.ts";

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
