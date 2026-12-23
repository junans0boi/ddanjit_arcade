import type { PickMode } from "./roster.ts";

/** 이 인원까지는 공유 글에 순위를 모두 적는다. */
export const SHARE_FULL_MAX = 8;
const SHARE_TOP = 3;

/** 이용자가 직접 보내는 글. 주소에는 이름을 넣지 않는다. 사람이 많아도 세 줄이다. */
export function shareText(names: readonly string[], order: readonly number[], mode: PickMode): string {
  const count = order.length;
  const picked = mode === "last" ? order[count - 1] : order[0];
  const place = (rank: number) => `${rank + 1}등 ${names[order[rank]]}`;
  const all = order.map((_, rank) => place(rank));
  const ranks =
    count <= SHARE_FULL_MAX
      ? all.join(" · ")
      : // 앞의 셋과 꼴찌만. 뽑힌 사람은 어느 쪽이든 여기 들어 있다.
        `${all.slice(0, SHARE_TOP).join(" · ")} … ${place(count - 1)}`;
  return [
    `[딴짓오락실] 퇴근 레이스 ${names.length}명`,
    `${mode === "last" ? "꼴찌, 오늘 당번은" : "오늘의 1등은"} ${names[picked]}`,
    ranks,
  ].join("\n");
}
