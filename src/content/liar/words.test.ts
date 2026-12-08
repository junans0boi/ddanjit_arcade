import { describe, expect, it } from "vitest";
import { CATEGORIES } from "./words.ts";

describe("라이어게임 제시어", () => {
  it("카테고리가 8개 이상이고 id와 이름이 겹치지 않는다", () => {
    expect(CATEGORIES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(CATEGORIES.map((c) => c.id)).size).toBe(CATEGORIES.length);
    expect(new Set(CATEGORIES.map((c) => c.label)).size).toBe(CATEGORIES.length);
    expect(CATEGORIES.map((c) => c.id)).not.toContain("random");
  });

  it.each(CATEGORIES)("$label: 40개 이상이고 빈 항목이 없다", ({ words }) => {
    expect(words.length).toBeGreaterThanOrEqual(40);
    for (const word of words) {
      expect(word).toBe(word.trim());
      expect(word.length).toBeGreaterThan(0);
      expect(word.length).toBeLessThanOrEqual(10);
    }
  });

  it("전체에서 중복이 없다", () => {
    const all = CATEGORIES.flatMap((c) => c.words.map((word) => word.replace(/\s/g, "")));
    const duplicates = all.filter((word, i) => all.indexOf(word) !== i);
    expect(duplicates).toEqual([]);
  });
});
