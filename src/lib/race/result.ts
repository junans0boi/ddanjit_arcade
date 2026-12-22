import type { PickMode } from "./roster.ts";

/** 이용자가 직접 보내는 글. 주소에는 이름을 넣지 않는다. */
export function shareText(names: readonly string[], order: readonly number[], mode: PickMode): string {
  const picked = mode === "last" ? order[order.length - 1] : order[0];
  return [
    `[딴짓오락실] 퇴근 레이스 ${names.length}명`,
    `${mode === "last" ? "꼴찌, 오늘 당번은" : "오늘의 1등은"} ${names[picked]}`,
    order.map((runner, rank) => `${rank + 1}등 ${names[runner]}`).join(" · "),
  ].join("\n");
}
