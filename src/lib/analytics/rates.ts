/** 집계에서 비율을 낸다. 사람 수가 아니라 횟수의 비율이다. */
import { GAME_SLUGS } from "../games.ts";

interface Counted {
  event: string;
  slug: string;
  count: number;
}

const total = (rows: readonly Counted[], event: string, slug?: string) =>
  rows
    .filter((row) => row.event === event && (slug === undefined || row.slug === slug))
    .reduce((sum, row) => sum + row.count, 0);

const ratio = (part: number, whole: number) => (whole > 0 ? part / whole : null);

/** 시작·완료·공유가 하나라도 있는 게임만 */
export function gameRates(rows: readonly Counted[]) {
  return GAME_SLUGS.map((slug) => {
    const [start, complete, share] = ["start", "complete", "share"].map((event) => total(rows, event, slug));
    return { slug, start, complete, share, completeRate: ratio(complete, start), shareRate: ratio(share, complete) };
  }).filter(({ start, complete, share }) => start + complete + share > 0);
}

export function returnRate(rows: readonly Counted[]) {
  const first = total(rows, "first");
  const return7 = total(rows, "return7");
  return { first, return7, rate: ratio(return7, first) };
}

export const percent = (rate: number | null) => (rate === null ? "-" : `${(rate * 100).toFixed(1)}%`);
