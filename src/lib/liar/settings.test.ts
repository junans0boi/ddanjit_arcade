import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, type Settings } from "./game.ts";
import { parseSettings } from "./settings.ts";

describe("설정 읽기", () => {
  it("저장한 값을 그대로 되살린다", () => {
    const saved: Settings = {
      count: 6,
      names: ["민수", "", "지영"],
      categoryId: "animal",
      fool: true,
      twoLiars: true,
      reversal: false,
      minutes: 5,
    };
    expect(parseSettings(JSON.stringify(saved))).toEqual(saved);
  });

  it("없거나 깨진 값은 기본값", () => {
    for (const text of [null, "", "{", "null", "3", '"글"']) {
      expect(parseSettings(text)).toEqual(DEFAULT_SETTINGS);
    }
  });

  it("범위를 벗어난 값을 걸러낸다", () => {
    const parsed = parseSettings(
      JSON.stringify({ count: 99, names: [1, "가".repeat(20)], minutes: 4, fool: "yes", categoryId: 3 }),
    );
    expect(parsed).toEqual({ ...DEFAULT_SETTINGS, names: ["", "가".repeat(10)] });
    expect(parseSettings(JSON.stringify({ count: 3.5 })).count).toBe(DEFAULT_SETTINGS.count);
    expect(parseSettings(JSON.stringify({ names: Array(30).fill("a") })).names).toHaveLength(10);
  });
});
