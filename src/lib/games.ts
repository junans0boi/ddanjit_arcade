/** 포털에 싣는 콘텐츠 목록. open이 false인 항목은 링크를 걸지 않는다. 통합 담당만 고친다. */
export type Category = "party" | "break" | "tool";

export const CATEGORY_LABELS: Record<Category, string> = {
  party: "모임용",
  break: "쉬는 시간용",
  tool: "도구",
};

export interface Game {
  slug: string;
  href: string;
  title: string;
  summary: string;
  category: Category;
  open: boolean;
}

export const GAMES: readonly Game[] = [
  { slug: "liar", href: "/liar", title: "라이어게임", summary: "폰 하나로 라이어 찾기", category: "party", open: false },
  { slug: "quiz", href: "/quiz", title: "초성·속담 일일 퀴즈", summary: "하루 한 번, 5번 안에 맞히기", category: "break", open: false },
  { slug: "typing", href: "/typing", title: "타자 속도 테스트", summary: "분당 타수와 정확도", category: "break", open: false },
  { slug: "wordchain", href: "/wordchain", title: "끝말잇기", summary: "컴퓨터와 30초 대결", category: "break", open: false },
  { slug: "players", href: "/players", title: "선수 이름 맞추기", summary: "힌트를 열며 이름 추리", category: "break", open: false },
  { slug: "salary", href: "/salary", title: "월급 시계", summary: "오늘 번 돈을 초 단위로", category: "tool", open: false },
  { slug: "lunch", href: "/lunch", title: "점심 메뉴 룰렛", summary: "링크로 모아 한 번에 정하기", category: "tool", open: false },
  { slug: "ladder", href: "/ladder", title: "사다리·룰렛 내기", summary: "커피 내기와 당번 정하기", category: "tool", open: false },
];
