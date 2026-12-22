import type { RacePlan } from "./plan.ts";

export interface Caption {
  at: number;
  text: string;
  /** 한 사람의 일이면 그 사람 번호 */
  runner: number | null;
}

/** 이보다 촘촘하면 읽을 수 없다. */
const MIN_GAP = 0.9;
const LINGER = 1.8;

/** 한 줄 중계. 겹치면 모두에게 생긴 일을 먼저 살린다. */
export function makeCaptions(plan: RacePlan, names: readonly string[]): Caption[] {
  const chosen: Caption[] = [];
  const add = (caption: Caption) => {
    const clear = chosen.every((other) => Math.abs(other.at - caption.at) >= MIN_GAP);
    if (clear && caption.at < plan.decisive - 0.7) chosen.push(caption);
  };
  const forAll = (at: number, text: string) => add({ at, text, runner: null });
  if (plan.light) forAll(plan.light.green, plan.light.greenLine);
  if (plan.boss) forAll(plan.boss.start, plan.boss.line);
  if (plan.blackout) forAll(plan.blackout.start, plan.blackout.line);
  if (plan.light) forAll(plan.light.red + 0.3, plan.light.redLine);
  for (const event of plan.events) {
    add({ at: event.start, text: `${names[event.runner]}, ${event.line}`, runner: event.runner });
  }
  return chosen.sort((a, b) => a.at - b.at);
}

/** 지금 보여 줄 중계의 번호. 없으면 -1 */
export function captionAt(captions: readonly Caption[], t: number): number {
  for (let i = captions.length - 1; i >= 0; i--) {
    if (t >= captions[i].at) return t < captions[i].at + LINGER ? i : -1;
  }
  return -1;
}
