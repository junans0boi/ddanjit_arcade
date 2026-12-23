/**
 * 경주표. 한 경주를 그대로 다시 만드는 데 필요한 것 전부다.
 *
 * 순위는 `crypto.getRandomValues`로 뽑은 그대로 적어 두고, 연출은 씨앗 하나에서 다시 만든다.
 * 그래서 다시 볼 때 순위는 물론 길에서 생기는 일까지 같다. 이름은 여기 없고, 표는 이 기기에만 남는다.
 */
import { drawOrder, randomBelow } from "./draw.ts";
import { planRace, type RacePlan, seededRandom } from "./plan.ts";

export type PickMode = "last" | "first";

export interface Ticket {
  mode: PickMode;
  /** 1등부터 꼴찌까지 사람 번호 */
  order: number[];
  /** 연출을 만드는 씨앗. 순위와는 상관없다. */
  seed: number;
  /** 달린 시각(ms) */
  at: number;
}

/** 새 경주를 뽑는다. 순위는 여기서 정해지고 그 뒤로 바뀌지 않는다. */
export function drawTicket(count: number, mode: PickMode, at: number): Ticket {
  return { mode, order: drawOrder(count), seed: randomBelow(2 ** 32), at };
}

/** 표 한 장은 언제나 같은 경주가 된다. */
export function raceOf(ticket: Ticket): RacePlan {
  return planRace(ticket.order, ticket.mode, seededRandom(ticket.seed));
}

/** 저장해 둔 표를 검사한다. 순위에 모두가 한 번씩 들어 있어야 한다. */
export function parseTicket(data: unknown, count: number): Ticket | null {
  if (typeof data !== "object" || data === null) return null;
  const { mode, order, seed, at } = data as Record<string, unknown>;
  if (mode !== "last" && mode !== "first") return null;
  if (!Array.isArray(order) || order.length !== count) return null;
  const seen = new Set<number>();
  for (const runner of order) {
    if (!Number.isInteger(runner) || runner < 0 || runner >= count || seen.has(runner)) return null;
    seen.add(runner);
  }
  if (!Number.isInteger(seed) || (seed as number) < 0 || (seed as number) >= 2 ** 32) return null;
  if (typeof at !== "number" || !Number.isFinite(at)) return null;
  return { mode, order: order as number[], seed: seed as number, at };
}

/** 다시 볼 때 언제 달린 경주인지 적는 말. "오늘 14:05", "12월 22일 14:05" */
export function whenText(at: number, now: number): string {
  const ran = new Date(at);
  const today = new Date(now);
  const sameDay =
    ran.getFullYear() === today.getFullYear() && ran.getMonth() === today.getMonth() && ran.getDate() === today.getDate();
  const clock = `${ran.getHours()}:${String(ran.getMinutes()).padStart(2, "0")}`;
  return sameDay ? `오늘 ${clock}` : `${ran.getMonth() + 1}월 ${ran.getDate()}일 ${clock}`;
}
