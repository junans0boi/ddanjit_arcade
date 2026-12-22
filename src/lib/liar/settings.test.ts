import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "./game.ts";
import { parseSaved, type Saved } from "./settings.ts";

describe("저장값 읽기", () => {
  it("저장한 값을 그대로 되살린다", () => {
    const saved: Saved = {
      settings: {
        count: 6,
        names: ["민수", "", "지영"],
        categoryId: "animal",
        fool: true,
        twoLiars: true,
        reversal: false,
        minutes: 5,
      },
      recent: ["사자", "호랑이"],
    };
    expect(parseSaved(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });

  it("쓸 수 없는 값은 기본값", () => {
    for (const data of [null, 3, "글", [], {}, { settings: null, recent: "x" }]) {
      expect(parseSaved(data)).toEqual({ settings: DEFAULT_SETTINGS, recent: [] });
    }
  });

  it("범위를 벗어난 값을 걸러낸다", () => {
    const read = (settings: unknown) => parseSaved({ settings }).settings;
    expect(read({ count: 99, names: [1, "가".repeat(20)], minutes: 4, fool: "yes", categoryId: 3 })).toEqual({
      ...DEFAULT_SETTINGS,
      names: ["", "가".repeat(10)],
    });
    expect(read({ count: 3.5 }).count).toBe(DEFAULT_SETTINGS.count);
    expect(read({ names: Array(30).fill("a") }).names).toHaveLength(10);

    const recent = [1, ...Array.from({ length: 80 }, (_, i) => `말${i}`)];
    expect(parseSaved({ recent }).recent).toHaveLength(60);
    expect(parseSaved({ recent }).recent.at(-1)).toBe("말79");
  });
});
