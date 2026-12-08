import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../../content/liar/words.ts";
import {
  cardFor,
  caughtAll,
  deal,
  DEFAULT_SETTINGS,
  liarCount,
  nameError,
  playerNames,
  type Settings,
  winner,
} from "./game.ts";

/** 값이 고정된 난수열 */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const settings = (patch: Partial<Settings>): Settings => ({ ...DEFAULT_SETTINGS, ...patch });

describe("이름", () => {
  it("비우거나 공백이면 참가자 N, 앞뒤 공백은 뗀다", () => {
    expect(playerNames({ count: 3, names: [" 민수 ", "  "] })).toEqual(["민수", "참가자 2", "참가자 3"]);
  });

  it("중복과 10자 초과를 막는다", () => {
    expect(nameError(["민수", "지영", "철수"])).toBeNull();
    expect(nameError(["민수", "민수"])).toContain("겹쳐요");
    expect(nameError(playerNames({ count: 3, names: ["참가자 2"] }))).toContain("겹쳐요");
    expect(nameError(["가".repeat(11)])).toContain("10자");
    expect(nameError(["가".repeat(10)])).toBeNull();
  });
});

describe("역할 배정", () => {
  it("라이어 2명은 5명 이상에서만", () => {
    expect(liarCount({ count: 4, twoLiars: true })).toBe(1);
    expect(liarCount({ count: 5, twoLiars: true })).toBe(2);
    expect(liarCount({ count: 10, twoLiars: false })).toBe(1);
  });

  it("모든 인원·변형 조합에서 라이어 수와 카드가 맞는다", () => {
    const random = seeded(7);
    for (let count = 3; count <= 10; count++) {
      for (const fool of [false, true]) {
        for (const twoLiars of [false, true]) {
          for (let i = 0; i < 50; i++) {
            const current = settings({ count, fool, twoLiars });
            const round = deal(current, CATEGORIES, random);
            const category = CATEGORIES.find((c) => c.id === round.categoryId)!;
            expect(round.liars).toHaveLength(liarCount(current));
            expect(new Set(round.liars).size).toBe(round.liars.length);
            expect(round.liars.every((p) => p >= 0 && p < count)).toBe(true);
            expect(category.words).toContain(round.word);

            const cards = Array.from({ length: count }, (_, p) => cardFor(round, p));
            const liarCards = round.liars.map((p) => cards[p]);
            const citizenCards = cards.filter((_, p) => !round.liars.includes(p));
            expect(citizenCards).toEqual(citizenCards.map(() => ({ kind: "word", word: round.word })));
            if (fool) {
              expect(round.foolWord).not.toBe(round.word);
              expect(category.words).toContain(round.foolWord);
              // 두 라이어는 같은 다른 제시어를 받는다.
              expect(liarCards).toEqual(liarCards.map(() => ({ kind: "word", word: round.foolWord })));
            } else {
              expect(liarCards).toEqual(liarCards.map(() => ({ kind: "liar" })));
            }
          }
        }
      }
    }
  });

  it("누구나 라이어가 될 수 있다", () => {
    const random = seeded(3);
    const seen = new Set<number>();
    for (let i = 0; i < 300; i++) seen.add(deal(settings({ count: 10 }), CATEGORIES, random).liars[0]);
    expect(seen.size).toBe(10);
  });

  it("난수가 양 끝값이어도 범위를 벗어나지 않는다", () => {
    for (const value of [0, 0.999999999, 1]) {
      const round = deal(settings({ count: 5, twoLiars: true, fool: true }), CATEGORIES, () => value);
      expect(round.word).toBeTruthy();
      expect(round.foolWord).toBeTruthy();
      expect(new Set(round.liars).size).toBe(2);
    }
  });

  it("고른 카테고리를 쓰고, 모르는 값과 random은 아무 카테고리나 고른다", () => {
    expect(deal(settings({ categoryId: "animal" }), CATEGORIES).categoryId).toBe("animal");
    expect(CATEGORIES.map((c) => c.id)).toContain(deal(settings({ categoryId: "없음" }), CATEGORIES).categoryId);
    const random = seeded(11);
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) seen.add(deal(settings({}), CATEGORIES, random).categoryId);
    expect(seen.size).toBe(CATEGORIES.length);
  });

  it("이미 나온 낱말은 피하고, 다 쓰면 다시 고른다", () => {
    const words = ["하나", "둘", "셋", "넷"];
    const categories = [{ id: "t", label: "시험", words }];
    const round = deal(settings({ fool: true }), categories, seeded(5), new Set(["하나", "둘"]));
    expect([round.word, round.foolWord].sort()).toEqual(["넷", "셋"]);
    const again = deal(settings({ fool: true }), categories, seeded(5), new Set(words));
    expect(words).toContain(again.word);
    expect(again.foolWord).not.toBe(again.word);
  });
});

describe("승패", () => {
  const round = { categoryId: "t", categoryLabel: "시험", word: "하나", foolWord: null, liars: [1, 3] };

  it("라이어 전원을 정확히 지목해야 잡은 것이다", () => {
    expect(caughtAll(round, [3, 1])).toBe(true);
    expect(caughtAll(round, [1])).toBe(false);
    expect(caughtAll(round, [1, 2])).toBe(false);
    expect(caughtAll(round, [1, 1])).toBe(false);
    expect(caughtAll(round, [1, 2, 3])).toBe(false);
    expect(caughtAll(round, [])).toBe(false);
  });

  it("역전 규칙", () => {
    expect(winner(false, true, false)).toBe("liars");
    expect(winner(true, true, false)).toBe("citizens");
    expect(winner(true, true, true)).toBe("liars");
    expect(winner(true, false, true)).toBe("citizens");
  });
});
