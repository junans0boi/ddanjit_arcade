import { CATEGORY_LABELS, type Category, type Game } from "../games.ts";

/** 홈에 보이는 갈래 순서 */
const CATEGORY_ORDER: readonly Category[] = ["party", "break", "tool"];

export interface CatalogSection {
  category: Category;
  label: string;
  games: Game[];
}

/** 목록을 세 갈래로 나눈다. 갈래 안의 순서는 원래 목록 순서를 따른다. */
export function catalogSections(games: readonly Game[]): CatalogSection[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    games: games.filter((game) => game.category === category),
  }));
}
