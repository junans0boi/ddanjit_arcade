import { describe, expect, it } from "vitest";
import { parseWins, recordResult, WINS_KEY } from "./wins.ts";

function memory(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(WINS_KEY, initial);
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe("이긴 횟수", () => {
  it("이상한 값은 0", () => {
    for (const value of [null, "", "abc", "-1", "1.5"]) expect(parseWins(value)).toBe(0);
  });

  it("이기면 1 더해 저장하고, 지면 그대로", () => {
    const store = memory("2");
    expect(recordResult(true, () => store)).toBe(3);
    expect(recordResult(false, () => store)).toBe(3);
  });

  it("저장소를 못 써도 던지지 않는다", () => {
    const broken = () => {
      throw new Error("blocked");
    };
    expect(recordResult(true, broken)).toBe(1);
  });
});
