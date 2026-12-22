import { caughtLine } from "../../content/kaltoe/lines.ts";
import { numberOf } from "./daily.ts";
import { isBetter, type Score } from "./record.ts";

/** 최단보다 몇 걸음 더 걸었는가로 정한다. */
export function gradeOf(steps: number, best: number): "칼퇴" | "정시 퇴근" | "눈치 퇴근" | "야근 확정" {
  const extra = steps - best;
  if (extra <= 0) return "칼퇴";
  if (extra <= 2) return "정시 퇴근";
  return extra <= 5 ? "눈치 퇴근" : "야근 확정";
}

export const caughtText = (caught: number): string => (caught === 0 ? "한 번도 안 들킴" : `${caught}번 들킴`);

export const titleOf = (no: number): string => (no >= 1 ? `칼퇴 ${no}호` : "칼퇴 맛보기 판");

/** 공유할 글과 주소. 길은 알려 주지 않는다. */
export function shareOf(date: string, score: Score, best: number): { text: string; url: string } {
  const no = numberOf(date);
  return {
    text: [
      `[딴짓오락실] ${titleOf(no)}`,
      `${score.steps}걸음 (최단 ${best}), ${caughtText(score.caught)}`,
      score.caught > 0 && `“${caughtLine(no, score.caught)}”`,
      score.steps <= best ? "이보다 빠른 길은 없어요. 비길 수는 있어요." : "더 빨리 나갈 사람?",
    ]
      .filter(Boolean)
      .join("\n"),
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
