/**
 * 콘텐츠 목록은 여기 하나다. 홈, 사이트맵, 측정 허용 목록, 출근 도장이 모두 이 목록을 쓴다.
 * open이 false면 홈에 "준비 중"으로 보이고 사이트맵에서 빠진다. 통합 담당만 고친다.
 */
export type Section = "today" | "together" | "quick";

export const GAME_SLUGS = ["kaltoe", "nunchi", "liar", "race", "typing", "salary"] as const;
export type GameSlug = (typeof GAME_SLUGS)[number];

export interface Game {
  slug: GameSlug;
  href: `/${GameSlug}`;
  title: string;
  summary: string;
  /** today의 게임을 끝내면 오늘 도장을 받는다. */
  section: Section;
  open: boolean;
}

const LIST: Record<GameSlug, Omit<Game, "slug" | "href">> = {
  kaltoe: { title: "칼퇴", summary: "시선을 피해 가방 챙겨 나가기", section: "today", open: false },
  nunchi: { title: "눈치", summary: "다수는 뭘 골랐을까요?", section: "today", open: false },
  liar: { title: "라이어게임", summary: "폰 하나로 3명부터", section: "together", open: true },
  race: { title: "퇴근 레이스", summary: "꼴찌가 오늘 당번", section: "together", open: false },
  typing: { title: "타자", summary: "내 손가락의 직급은?", section: "quick", open: true },
  salary: { title: "월급 시계", summary: "오늘 번 돈을 실시간으로", section: "quick", open: true },
};

export const gameOf = (slug: GameSlug): Game => ({ slug, href: `/${slug}`, ...LIST[slug] });

export const GAMES: readonly Game[] = GAME_SLUGS.map(gameOf);

export const gamesIn = (section: Section): Game[] => GAMES.filter((game) => game.section === section);

export const isGameSlug = (value: unknown): value is GameSlug => GAME_SLUGS.some((slug) => slug === value);
