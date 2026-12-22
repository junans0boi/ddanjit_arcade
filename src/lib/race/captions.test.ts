import assert from "node:assert/strict";
import { test } from "vitest";
import { makeCaptions } from "./captions.ts";
import { planRace, seededRandom } from "./plan.ts";

const names = Array.from({ length: 12 }, (_, i) => `사람${i}`);

test("중계는 읽을 틈을 두고 나오고, 모두에게 생긴 일은 빠지지 않는다", () => {
  for (let seed = 0; seed < 30; seed++) {
    const plan = planRace(names.map((_, i) => i), "last", seededRandom(seed));
    const captions = makeCaptions(plan, names);
    captions.forEach((caption, i) => {
      if (i > 0) assert.ok(caption.at - captions[i - 1].at >= 0.9, `${seed}: ${caption.text}`);
      assert.ok(caption.at < plan.decisive);
    });
    for (const line of [plan.boss?.line, plan.blackout?.line, plan.light?.greenLine]) {
      if (line) assert.ok(captions.some((caption) => caption.text === line), line);
    }
    assert.ok(captions.length >= 5);
  }
});
