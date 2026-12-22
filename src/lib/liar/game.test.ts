import { describe, expect, it } from "vitest";
import { CATEGORIES, type WordCategory } from "../../content/liar/words.ts";
import {
  afterLook,
  cardFor,
  caughtAll,
  deal,
  DEFAULT_SETTINGS,
  liarCount,
  MIN_LOOK_MS,
  nameError,
  playerNames,
  RECENT_MAX,
  remember,
  type Round,
  type Settings,
  shareText,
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
const tiny = (...groups: string[][]): WordCategory[] => [{ id: "t", label: "시험", groups, words: groups.flat() }];

describe("이름", () => {
  it("비우거나 공백이면 N번, 앞뒤 공백은 뗀다", () => {
    expect(playerNames({ count: 3, names: [" 민수 ", "  "] })).toEqual(["민수", "2번", "3번"]);
  });

  it("중복과 10자 초과를 막는다", () => {
    expect(nameError(["민수", "지영", "철수"])).toBeNull();
    expect(nameError(["민수", "민수"])).toContain("겹쳐요");
    expect(nameError(playerNames({ count: 3, names: ["2번"] }))).toContain("겹쳐요");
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
            expect(round.first).toBeGreaterThanOrEqual(0);
            expect(round.first).toBeLessThan(count);
            expect(category.words).toContain(round.word);

            const cards = Array.from({ length: count }, (_, p) => cardFor(round, p));
            const liarCards = round.liars.map((p) => cards[p]);
            const citizenCards = cards.filter((_, p) => !round.liars.includes(p));
            expect(citizenCards).toEqual(citizenCards.map(() => ({ kind: "word", word: round.word })));
            if (fool) {
              expect(round.foolWord).not.toBe(round.word);
              // 짝은 같은 묶음에서 고른다.
              const group = category.groups.find((words) => words.includes(round.word))!;
              expect(group).toContain(round.foolWord);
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

  it("누구나 라이어와 첫 순서가 될 수 있고, 첫 순서는 라이어를 알려 주지 않는다", () => {
    const random = seeded(3);
    const liars = new Set<number>();
    const firsts = new Set<number>();
    let same = 0;
    for (let i = 0; i < 5000; i++) {
      const round = deal(settings({ count: 10 }), CATEGORIES, random);
      liars.add(round.liars[0]);
      firsts.add(round.first);
      if (round.liars[0] === round.first) same++;
    }
    expect(liars.size).toBe(10);
    expect(firsts.size).toBe(10);
    expect(same / 5000).toBeGreaterThan(0.08);
    expect(same / 5000).toBeLessThan(0.12);
  });

  it("난수가 양 끝값이어도 범위를 벗어나지 않는다", () => {
    for (const value of [0, 0.999999999, 1]) {
      const round = deal(settings({ count: 5, twoLiars: true, fool: true }), CATEGORIES, () => value);
      expect(round.word).toBeTruthy();
      expect(round.foolWord).toBeTruthy();
      expect(round.first).toBeLessThan(5);
      expect(new Set(round.liars).size).toBe(2);
    }
  });

  it("고른 카테고리를 쓰고, 모르는 값과 random은 아무 카테고리나 고른다", () => {
    expect(deal(settings({ categoryId: "animal" }), CATEGORIES).categoryId).toBe("animal");
    expect(CATEGORIES.map((c) => c.id)).toContain(deal(settings({ categoryId: "없음" }), CATEGORIES).categoryId);
    const random = seeded(11);
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) seen.add(deal(settings({}), CATEGORIES, random).categoryId);
    expect(seen.size).toBe(CATEGORIES.length);
  });
});

describe("최근 제시어", () => {
  it("최근에 나온 낱말은 피하고, 다 나왔으면 다시 고른다", () => {
    const categories = tiny(["하나", "둘", "셋", "넷"]);
    for (let seed = 1; seed < 20; seed++) {
      const round = deal(settings({ fool: true }), categories, seeded(seed), ["하나", "둘"]);
      expect([round.word, round.foolWord].sort()).toEqual(["넷", "셋"]);
    }
    const again = deal(settings({ fool: true }), categories, seeded(5), ["하나", "둘", "셋", "넷"]);
    expect(categories[0].words).toContain(again.word);
    expect(again.foolWord).not.toBe(again.word);
  });

  it("묶음에 새 낱말이 없으면 최근 낱말이라도 같은 묶음에서 짝을 고른다", () => {
    const round = deal(settings({ fool: true }), tiny(["하나", "둘"], ["셋", "넷"]), seeded(5), ["둘", "셋", "넷"]);
    expect(round).toMatchObject({ word: "하나", foolWord: "둘" });
  });

  it("최근 60개만 기억한다", () => {
    const round = { word: "새말", foolWord: "짝" } as Round;
    const recent = remember(Array.from({ length: 60 }, (_, i) => `말${i}`), round);
    expect(RECENT_MAX).toBe(60);
    expect(recent).toHaveLength(60);
    expect(recent[0]).toBe("말2");
    expect(recent.slice(-2)).toEqual(["새말", "짝"]);
    expect(remember([], { ...round, foolWord: null })).toEqual(["새말"]);
  });

  it("한 카테고리로만 해도 60판 동안 겹치지 않는다", () => {
    const random = seeded(9);
    let recent: string[] = [];
    for (let i = 0; i < 60; i++) {
      const round = deal(settings({ categoryId: "snack" }), CATEGORIES, random, recent);
      expect(recent).not.toContain(round.word);
      recent = remember(recent, round);
    }
  });
});

describe("카드를 본 뒤", () => {
  it("스치듯 누른 것은 본 것으로 치지 않는다", () => {
    expect(afterLook({ heldMs: MIN_LOOK_MS - 1, released: true }, false)).toBe("again");
    expect(afterLook({ heldMs: MIN_LOOK_MS - 1, released: true }, true)).toBe("again");
    expect(afterLook({ heldMs: MIN_LOOK_MS, released: true }, false)).toBe("seen");
  });

  it("마지막 사람은 손을 떼면 토론으로 가지만, 전화·보스 키로 가려졌으면 가지 않는다", () => {
    expect(afterLook({ heldMs: 1000, released: true }, true)).toBe("discuss");
    expect(afterLook({ heldMs: 1000, released: false }, true)).toBe("seen");
  });
});

describe("승패", () => {
  const round: Round = {
    categoryId: "t",
    categoryLabel: "시험",
    word: "하나",
    foolWord: null,
    liars: [1, 3],
    first: 0,
  };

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

  it("공유 글은 4줄 이하이고 라이어와 제시어를 담는다", () => {
    const names = ["1번", "2번", "3번", "4번", "5번"];
    expect(shareText(round, names, "liars")).toBe(
      "[딴짓오락실] 라이어게임\n5명 중 라이어: 2번, 4번\n제시어: 하나\n라이어 승리!",
    );
    expect(shareText({ ...round, foolWord: "둘" }, names, "citizens")).toBe(
      "[딴짓오락실] 라이어게임\n5명 중 라이어: 2번, 4번\n제시어: 하나 (라이어 카드: 둘)\n시민 승리!",
    );
  });
});
