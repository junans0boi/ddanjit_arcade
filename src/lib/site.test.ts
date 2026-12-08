import { describe, expect, it } from "vitest";
import { SITE_URL } from "./site.ts";

describe("site", () => {
  it("사이트 주소가 올바른 URL이고 끝에 /가 없다", () => {
    expect(() => new URL(SITE_URL)).not.toThrow();
    expect(SITE_URL.endsWith("/")).toBe(false);
  });
});
