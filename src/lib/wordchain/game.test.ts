import { describe, expect, it } from "vitest";
import { WORDS } from "../../content/wordchain/words.ts";
import {
  buildDictionary,
  computerMove,
  continuations,
  judge,
  myWordCount,
  openingWord,
  play,
  type GameState,
} from "./game.ts";

const dict = buildDictionary(["사과", "과자", "자두", "두유", "유리", "이마", "마늘", "과학", "자력", "역사", "리듬"]);
const first = () => 0;

describe("judge", () => {
  const used = new Set(["사과", "과자"]);

  it("이어지는 사전 단어는 통과", () => {
    expect(judge(dict, "자두", "과자", used)).toBeNull();
  });

  it("두음법칙으로 이을 수 있다", () => {
    expect(judge(dict, "역사", "자력", new Set())).toBeNull();
    expect(judge(dict, "이마", "유리", new Set())).toBeNull();
  });

  it("거절 이유를 알려준다", () => {
    expect(judge(dict, "자", "과자", used)).toBe("shape");
    expect(judge(dict, "자a", "과자", used)).toBe("shape");
    expect(judge(dict, "두유", "과자", used)).toBe("start");
    expect(judge(dict, "과자", "사과", used)).toBe("used");
    expect(judge(dict, "자갈", "과자", used)).toBe("unknown");
  });
});

describe("computerMove", () => {
  it("상대가 이을 수 있는 단어를 먼저 고른다", () => {
    // "과학"은 막다른 말, "과자"는 뒤가 있다.
    for (const random of [() => 0, () => 0.99]) {
      expect(computerMove(dict, "사과", new Set(["사과"]), random)).toBe("과자");
    }
  });

  it("막다른 단어밖에 없으면 그것을 낸다", () => {
    expect(computerMove(dict, "사과", new Set(["사과", "과자"]), first)).toBe("과학");
  });

  it("낼 단어가 없으면 null", () => {
    expect(computerMove(dict, "과학", new Set(), first)).toBeNull();
  });
});

describe("play", () => {
  const start: GameState = { turns: [{ by: "computer", word: "사과" }], outcome: null };

  it("내 단어에 컴퓨터가 이어 간다", () => {
    const { state, rejection } = play(dict, start, "과자", first);
    expect(rejection).toBeNull();
    expect(state.turns.map((turn) => turn.word)).toEqual(["사과", "과자", "자두"]);
    expect(myWordCount(state.turns)).toBe(1);
  });

  it("거절되면 상태가 그대로다", () => {
    const result = play(dict, start, "자두", first);
    expect(result.rejection).toBe("start");
    expect(result.state).toBe(start);
  });

  it("컴퓨터가 이을 말이 없으면 이긴다", () => {
    const later: GameState = { turns: [{ by: "me", word: "마늘" }, ...start.turns], outcome: null };
    expect(play(dict, later, "과학", first).state.outcome).toBe("win");
  });

  it("첫 답으로는 판을 끝낼 수 없다", () => {
    const result = play(dict, start, "과학", first);
    expect(result.rejection).toBe("first");
    expect(result.state).toBe(start);
  });

  it("끝난 판에는 더 낼 수 없다", () => {
    const over: GameState = { ...start, outcome: "timeout" };
    expect(play(dict, over, "과자", first).state).toBe(over);
  });
});

describe("직접 작성한 단어 목록", () => {
  const full = buildDictionary(WORDS);

  it("두 글자 이상의 한글만 있다", () => {
    expect(WORDS.filter((word) => !/^[가-힣]{2,}$/.test(word))).toEqual([]);
  });

  it("1,500개 이상이다", () => {
    expect(full.words.length).toBeGreaterThanOrEqual(1500);
  });

  it("첫 단어는 이을 말이 5개 이상이다", () => {
    for (const value of [0, 0.5, 0.999]) {
      const word = openingWord(full, () => value);
      expect(continuations(full, word, new Set([word])).length).toBeGreaterThanOrEqual(5);
    }
  });

  it("컴퓨터가 이을 수 없는 끝 글자가 있어 이길 길이 있다", () => {
    expect(computerMove(full, "알루미늄", new Set(), first)).toBeNull();
  });
});
