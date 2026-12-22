import type { RacePlan } from "@/lib/race/plan";

/** 추첨과 연출까지 끝난 한 판 */
export interface Race {
  names: string[];
  plan: RacePlan;
}
