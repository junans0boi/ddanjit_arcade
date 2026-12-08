import { describe, expect, it } from "vitest";
import { site } from "./site";

describe("site", () => {
  it("사이트 주소가 올바른 URL이다", () => {
    expect(() => new URL(site.url)).not.toThrow();
  });
});
