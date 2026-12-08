import { describe, expect, it } from "vitest";
import { formatRemaining } from "./timer.ts";

describe("남은 시간 표시", () => {
  it("분:초로 올림한다", () => {
    expect(formatRemaining(180_000)).toBe("3:00");
    expect(formatRemaining(179_001)).toBe("3:00");
    expect(formatRemaining(61_000)).toBe("1:01");
    expect(formatRemaining(1)).toBe("0:01");
    expect(formatRemaining(0)).toBe("0:00");
    expect(formatRemaining(-500)).toBe("0:00");
  });
});
