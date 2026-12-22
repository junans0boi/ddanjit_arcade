/** 번 돈을 바꿔 볼 물건. 값은 시세가 아니라 우리가 정한 가정값이고 사용자가 바꿀 수 있다. */
export const ITEMS = {
  coffee: { name: "커피", unit: "잔", price: 4_500 },
  gimbap: { name: "김밥", unit: "줄", price: 4_000 },
  fishbread: { name: "붕어빵", unit: "마리", price: 1_000 },
  chicken: { name: "치킨", unit: "마리", price: 22_000 },
} as const;

export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
export const MAX_PRICE = 10_000_000;

export interface Choice {
  item: ItemId;
  /** 사용자가 바꾼 값만 */
  prices: Partial<Record<ItemId, number>>;
}

export const DEFAULT_CHOICE: Choice = { item: "coffee", prices: {} };

const isItem = (value: unknown): value is ItemId => ITEM_IDS.some((id) => id === value);
const isPrice = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) > 0 && Number(value) <= MAX_PRICE;

export function parseChoice(data: unknown): Choice | null {
  if (typeof data !== "object" || data === null) return null;
  const { item, prices } = data as Record<string, unknown>;
  if (!isItem(item)) return null;
  const entries = Object.entries(typeof prices === "object" && prices !== null ? prices : {});
  return { item, prices: Object.fromEntries(entries.filter(([id, price]) => isItem(id) && isPrice(price))) };
}

export const priceOf = ({ item, prices }: Choice): number => prices[item] ?? ITEMS[item].price;

/** "2.3". 버림이라 다 벌기 전에는 한 개가 되지 않는다. */
export const countOf = (earned: number, price: number): string =>
  (Math.floor((earned * 10) / price) / 10).toLocaleString("ko-KR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

/** 지금 채우는 한 개가 얼마나 찼는지 0~1 */
export const fillOf = (earned: number, price: number): number => (earned / price) % 1;
