import type { RacePlan } from "@/lib/race/plan";
import type { Ticket } from "@/lib/race/ticket";

/** 추첨과 연출까지 끝난 한 판 */
export interface Race {
  names: string[];
  /** 이 판을 그대로 다시 만드는 표 */
  ticket: Ticket;
  plan: RacePlan;
}
