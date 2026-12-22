import type { Side } from "@/lib/nunchi/nunchi";

/** 두 선택지의 색. 면 위 글자는 늘 text-ink. 색만으로 구분하지 않고 글과 자리를 함께 쓴다. */
export const SIDE: Record<Side, { face: string; suit: string }> = {
  a: { face: "#ffb394", suit: "#e8694a" },
  b: { face: "#a9ccff", suit: "#3f74d9" },
};
