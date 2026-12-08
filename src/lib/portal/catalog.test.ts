import assert from "node:assert/strict";
import { test } from "vitest";
import { GAMES } from "../games.ts";
import { catalogSections } from "./catalog.ts";

test("모임용, 쉬는 시간용, 도구 순서의 세 갈래", () => {
  assert.deepEqual(
    catalogSections(GAMES).map((section) => section.label),
    ["모임용", "쉬는 시간용", "도구"],
  );
});

test("모든 콘텐츠가 한 번씩만 실린다", () => {
  const slugs = catalogSections(GAMES).flatMap((section) => section.games.map((game) => game.slug));
  assert.deepEqual([...slugs].sort(), GAMES.map((game) => game.slug).sort());
});
