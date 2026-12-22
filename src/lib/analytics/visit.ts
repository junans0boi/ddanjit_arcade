/** 다시 오는 비율을 재는 방법: 브라우저가 첫 방문 날짜만 기억하고, 서버에는 개수만 보낸다. */
import { daysBetween, isDate } from "../time.ts";

export const VISIT_KEY = "ddanjit:visit";
const RETURN_WINDOW_DAYS = 7;

export interface Visit {
  /** 이 브라우저의 첫 방문 KST 날짜 */
  first: string;
  /** return7을 이미 보냈는지 */
  returned: boolean;
}

export function parseVisit(data: unknown): Visit | null {
  if (typeof data !== "object" || data === null) return null;
  const { first, returned } = data as Record<string, unknown>;
  return isDate(first) ? { first, returned: returned === true } : null;
}

export function nextVisit(visit: Visit | null, today: string): { visit: Visit; event: "first" | "return7" | null } {
  if (!visit) return { visit: { first: today, returned: false }, event: "first" };
  const days = daysBetween(visit.first, today);
  if (visit.returned || days < 1 || days > RETURN_WINDOW_DAYS) return { visit, event: null };
  return { visit: { ...visit, returned: true }, event: "return7" };
}
