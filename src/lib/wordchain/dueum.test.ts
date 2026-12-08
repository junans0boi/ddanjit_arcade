import { describe, expect, it } from "vitest";
import { startSyllables } from "./dueum.ts";

describe("두음법칙", () => {
  it.each([
    ["력", "역"],
    ["리", "이"],
    ["료", "요"],
    ["류", "유"],
    ["락", "낙"],
    ["로", "노"],
    ["루", "누"],
    ["름", "늠"],
    ["래", "내"],
    ["녀", "여"],
    ["니", "이"],
  ])("%s → %s 도 허용", (from, to) => {
    expect(startSyllables(from)).toEqual([from, to]);
  });

  it.each(["나", "역", "가", "러", "너", "a"])("%s 는 그대로", (syllable) => {
    expect(startSyllables(syllable)).toEqual([syllable]);
  });
});
