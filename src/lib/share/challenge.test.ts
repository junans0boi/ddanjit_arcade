import { describe, expect, it } from "vitest";
import { kaltoePreview, typingPreview } from "./challenge.ts";

describe("도전 링크 미리보기", () => {
  it("칼퇴 도전 값을 제목에 싣는다", () => {
    expect(kaltoePreview({ d: "12", s: "14", c: "2" })).toEqual({
      title: "칼퇴 12호, 14걸음에 도전",
      description: "2번 들키고 14걸음에 나갔대요. 같은 판에서 더 빨리 나가 보세요.",
    });
    expect(kaltoePreview({ d: "1", s: "9", c: "0" })?.description).toContain("한 번도 안 들키고");
  });

  it("값이 빠지거나 이상하면 기본 글을 쓰게 null을 돌려준다", () => {
    expect(kaltoePreview({})).toBeNull();
    expect(kaltoePreview({ d: "12", s: "14" })).toBeNull();
    expect(kaltoePreview({ d: "0", s: "14", c: "0" })).toBeNull();
    expect(kaltoePreview({ d: "12", s: "<b>", c: "0" })).toBeNull();
    expect(kaltoePreview({ d: ["1", "2"], s: "14", c: "0" })).toBeNull();
  });

  it("타자 도전 타수를 제목에 싣는다", () => {
    expect(typingPreview({ s: "352" }, 1500)?.title).toBe("분당 352타에 도전");
    expect(typingPreview({ s: "9999" }, 1500)).toBeNull();
    expect(typingPreview({ s: "0" }, 1500)).toBeNull();
  });
});
