import { describe, expect, it } from "vitest";
import { AS_OF, PLAYERS } from "../../content/players/players.ts";
import {
  addAttempt,
  ageOn,
  findPlayers,
  hintsFor,
  isCorrect,
  isOver,
  openHintCount,
  pickPlayer,
  resultText,
  type Round,
} from "./game.ts";
import type { Player } from "./types.ts";

// 규칙 시험용 가짜 선수
const player = (id: string, name: string, extra: Partial<Player> = {}): Player => ({
  id,
  name,
  aliases: [],
  nationality: "가나다",
  positions: ["공격수"],
  birthDate: "2000-05-10",
  team: "시험 FC",
  ...extra,
});
const kim = player("Q1", "김시험", { aliases: ["Kim Siheom"] });
const hong = player("Q2", "가짜 홍길동", { team: "다른 FC" });
const pool = [kim, hong];

describe("나이", () => {
  it("생일 전날과 당일", () => {
    expect(ageOn("2000-05-10", "2026-05-09")).toBe(25);
    expect(ageOn("2000-05-10", "2026-05-10")).toBe(26);
  });
});

describe("이름 찾기", () => {
  it("띄어쓰기·대소문자를 무시하고 다른 표기도 받는다", () => {
    expect(findPlayers(pool, " 김 시험 ")).toEqual([kim]);
    expect(findPlayers(pool, "kim siheom")).toEqual([kim]);
  });

  it("성만 써도 한 명이면 받는다", () => {
    expect(findPlayers(pool, "홍길동")).toEqual([hong]);
    expect(findPlayers([...pool, player("Q3", "다른 홍길동")], "홍길동")).toEqual([]);
  });

  it("없는 이름은 빈 목록", () => {
    expect(findPlayers(pool, "")).toEqual([]);
    expect(findPlayers(pool, "없는사람")).toEqual([]);
  });

  it("힌트가 모두 같은 선수는 정답으로 인정한다", () => {
    const twin = player("Q9", "박시험");
    expect(isCorrect([twin], kim, "2026-12-08")).toBe(true);
    expect(isCorrect([hong], kim, "2026-12-08")).toBe(false);
  });
});

describe("한 판", () => {
  const start: Round = { answer: kim, attempts: [] };

  it("틀리거나 넘길 때마다 힌트가 하나씩 열린다", () => {
    expect(openHintCount(start)).toBe(1);
    expect(openHintCount(addAttempt(addAttempt(start, "wrong"), "skip"))).toBe(3);
  });

  it("다섯 번이면 끝나고 더 늘지 않는다", () => {
    let round = start;
    for (let i = 0; i < 7; i++) round = addAttempt(round, "wrong");
    expect(round.attempts).toHaveLength(5);
    expect(isOver(round)).toBe(true);
    expect(resultText(round)).toBe("선수 이름 맞추기 X/5\n🟥🟥🟥🟥🟥");
  });

  it("맞히면 결과 글에 시도 횟수만 남고 정답은 없다", () => {
    const round = addAttempt(addAttempt(start, "skip"), "correct");
    expect(isOver(round)).toBe(true);
    expect(resultText(round)).toBe("선수 이름 맞추기 2/5\n⬜🟩");
    expect(resultText(round)).not.toContain(kim.name);
  });

  it("이미 나온 선수는 다시 고르지 않고, 다 나오면 처음부터", () => {
    expect(pickPlayer(pool, new Set(["Q1"]), () => 0)).toBe(hong);
    expect(pickPlayer(pool, new Set(["Q1", "Q2"]), () => 0)).toBe(kim);
  });
});

describe("선수 데이터", () => {
  it("100명 이상이고 항목 번호가 겹치지 않는다", () => {
    expect(PLAYERS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(PLAYERS.map((p) => p.id)).size).toBe(PLAYERS.length);
  });

  it("모든 선수에게 출처 번호와 힌트 값이 있다", () => {
    for (const p of PLAYERS) {
      expect(p.id).toMatch(/^Q\d+$/);
      expect(p.birthDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ageOn(p.birthDate, AS_OF)).toBeGreaterThanOrEqual(15);
      expect(p.positions.length).toBeGreaterThan(0);
      for (const hint of hintsFor(p, AS_OF)) expect(hint.value).toBeTruthy();
    }
  });

  it("화면 이름을 그대로 쓰면 그 선수가 찾아진다", () => {
    for (const p of PLAYERS) expect(findPlayers(PLAYERS, p.name)).toContain(p);
  });
});
