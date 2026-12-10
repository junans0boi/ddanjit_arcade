import type { IconName } from "@/components/Icon";

/** 홈에서 콘텐츠마다 쓰는 아이콘과 바탕색 */
export const LOOK: Record<string, { icon: IconName; badge: string }> = {
  liar: { icon: "users", badge: "bg-accent text-white" },
  quiz: { icon: "quiz", badge: "bg-accent text-white" },
  typing: { icon: "keyboard", badge: "bg-stamp text-white" },
  wordchain: { icon: "link", badge: "bg-mint text-white" },
  players: { icon: "ball", badge: "bg-gold text-text-primary" },
  salary: { icon: "clock", badge: "bg-lilac text-white" },
  lunch: { icon: "bowl", badge: "bg-stamp text-white" },
  ladder: { icon: "ladder", badge: "bg-mint text-white" },
};

/** 목록 오른쪽에 붙이는 내 기록. 기록이 없으면 붙이지 않는다. */
export function recordLabel(slug: string, value: number | undefined): { label: string; value: string } | null {
  if (!value) return null;
  if (slug === "typing") return { label: "내 최고", value: `${value}타` };
  if (slug === "wordchain") return { label: "이긴 판", value: String(value) };
  if (slug === "players") return { label: "맞힌 선수", value: String(value) };
  return null;
}

/** 홈 갈래 제목 아래 한 줄 */
export const CATEGORY_TAGLINES: Record<string, string> = {
  party: "친구랑 폰 하나로",
  break: "혼자 한 판",
  tool: "점심·내기·월급",
};
