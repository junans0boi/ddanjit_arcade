import { describe, expect, it } from "vitest";
import { RECENT_MAX } from "../../lib/liar/game.ts";
import { CATEGORIES } from "./words.ts";

const squash = (word: string) => word.replace(/\s/g, "");

describe("라이어게임 제시어", () => {
  it("카테고리 12개 이상, 제시어 1,000개 이상이고 id와 이름이 겹치지 않는다", () => {
    expect(CATEGORIES.length).toBeGreaterThanOrEqual(12);
    expect(CATEGORIES.flatMap((c) => c.words).length).toBeGreaterThanOrEqual(1000);
    expect(new Set(CATEGORIES.map((c) => c.id)).size).toBe(CATEGORIES.length);
    expect(new Set(CATEGORIES.map((c) => c.label)).size).toBe(CATEGORIES.length);
    expect(CATEGORIES.map((c) => c.id)).not.toContain("random");
  });

  it.each(CATEGORIES)("$label: 최근 제시어를 피해도 남고, 묶음마다 짝을 고를 수 있다", ({ words, groups }) => {
    // 한 카테고리만 골라 계속해도 최근 제시어를 빼고 고를 것이 있어야 한다.
    expect(words.length).toBeGreaterThan(RECENT_MAX);
    for (const group of groups) expect(group.length).toBeGreaterThanOrEqual(4);
  });

  it("글자 수가 카드에 들어가고 한글만 쓴다", () => {
    for (const word of CATEGORIES.flatMap((c) => c.words)) {
      expect(word).toMatch(/^[가-힣]+( [가-힣]+)*$/);
      expect(squash(word).length, word).toBeLessThanOrEqual(8);
    }
  });

  it("전체에서 중복이 없다", () => {
    const all = CATEGORIES.flatMap((c) => c.words.map(squash));
    expect(all.filter((word, i) => all.indexOf(word) !== i)).toEqual([]);
  });
});
