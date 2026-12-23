import { caughtLine } from "../../content/kaltoe/lines.ts";
import { numberOf } from "./daily.ts";
import { isBetter, type Score } from "./record.ts";
import { GRADE_LABEL, gradeCodeOf } from "./tally.ts";

export const gradeOf = (steps: number, best: number) => GRADE_LABEL[gradeCodeOf(steps, best)];

export const caughtText = (caught: number): string => (caught === 0 ? "한 번도 안 들킴" : `${caught}번 들킴`);

export const titleOf = (no: number): string => (no >= 1 ? `칼퇴 ${no}호` : "칼퇴 맛보기 판");

const BAR_CELLS = 10;

/**
 * 최단 대비 내 걸음을 열 칸으로 줄인 막대. 다 차면 최단이고, 돌아간 만큼 빈다.
 * 길이가 늘 같아 대화방에서 줄이 넘어가지 않고, 걸음 수만 담아 길을 드러내지 않는다.
 */
export function stepBar(steps: number, best: number): string {
  const filled = steps <= best ? BAR_CELLS : Math.max(1, Math.min(BAR_CELLS - 1, Math.round((best / steps) * BAR_CELLS)));
  return "■".repeat(filled) + "□".repeat(BAR_CELLS - filled);
}

/** 공유할 글과 주소. 길은 알려 주지 않는다. */
export function shareOf(date: string, score: Score, best: number): { text: string; url: string } {
  const no = numberOf(date);
  return {
    text: [
      `[딴짓오락실] ${titleOf(no)}`,
      `${stepBar(score.steps, best)} ${score.steps}걸음 (최단 ${best})`,
      score.caught > 0 ? `${caughtText(score.caught)} “${caughtLine(no, score.caught)}”` : caughtText(score.caught),
      score.steps <= best ? "이보다 빠른 길은 없어요. 비길 수는 있어요." : "더 빨리 나갈 사람?",
    ].join("\n"),
    url: no >= 1 ? `/kaltoe?d=${no}&s=${score.steps}&c=${score.caught}` : "/kaltoe",
  };
}

export interface Challenge extends Score {
  no: number;
}

/** 도전 링크 읽기. 없거나, 아직 안 나온 판이거나, 값이 이상하면 null. 최단보다 짧은지는 판을 연 뒤에 본다. */
export function parseChallenge(search: string, today: string): Challenge | null {
  const params = new URLSearchParams(search);
  const read = (name: string, min: number, max: number) => {
    const raw = params.get(name) ?? "";
    const value = Number(raw);
    return /^\d{1,5}$/.test(raw) && value >= min && value <= max ? value : null;
  };
  const no = read("d", 1, numberOf(today));
  const steps = read("s", 1, 999);
  const caught = read("c", 0, 999);
  return no === null || steps === null || caught === null ? null : { no, steps, caught };
}

/** 걸음이 적으면 이긴다. 걸음이 같으면 덜 들킨 쪽이 이긴다. */
export function compare(mine: Score, theirs: Score): { outcome: "win" | "draw" | "lose"; text: string } {
  const steps = Math.abs(mine.steps - theirs.steps);
  const caught = Math.abs(mine.caught - theirs.caught);
  if (isBetter(mine, theirs)) {
    return {
      outcome: "win",
      text: steps > 0 ? `친구보다 ${steps}걸음 먼저 나갔어요` : `걸음은 같은데 ${caught}번 덜 들켰어요`,
    };
  }
  if (isBetter(theirs, mine)) {
    return {
      outcome: "lose",
      text: steps > 0 ? `친구가 ${steps}걸음 먼저 나갔어요` : `걸음은 같은데 ${caught}번 더 들켰어요`,
    };
  }
  return { outcome: "draw", text: "친구와 똑같이 나갔어요" };
}
