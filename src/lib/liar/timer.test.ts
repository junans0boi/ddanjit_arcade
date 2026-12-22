import { describe, expect, it } from "vitest";
import { formatRemaining, remaining, run, stop } from "./timer.ts";

describe("남은 시간", () => {
  it("흐른 만큼 줄고 0에서 멈춘다", () => {
    const clock = run({ left: 1000, since: null }, 100);
    expect(remaining(clock, 100)).toBe(1000);
    expect(remaining(clock, 600)).toBe(500);
    expect(remaining(clock, 9999)).toBe(0);
  });

  it("멈춘 동안은 줄지 않고, 이어서 간다", () => {
    const stopped = stop({ left: 1000, since: 0 }, 400);
    expect(remaining(stopped, 50_000)).toBe(600);
    const again = run(stopped, 50_000);
    expect(remaining(again, 50_100)).toBe(500);
  });

  it("두 번 멈추거나 두 번 시작해도 달라지지 않는다", () => {
    const stopped = stop({ left: 1000, since: 0 }, 400);
    expect(stop(stopped, 900)).toEqual(stopped);
    const going = run(stopped, 1000);
    expect(run(going, 1500)).toEqual(going);
  });
});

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
