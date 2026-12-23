import type { CardSpec } from "../card/layout.ts";
import { daysBetween } from "../time.ts";
import { type Earnings, formatWon, MASKED_WON } from "./earnings.ts";

/** 퇴근 뒤에 보여 주는 마무리 한마디 */
export const FAREWELLS: readonly string[] = [
  "오늘 몫은 다 벌었어요. 이제 회사 생각은 무급이에요.",
  "수고했어요. 남은 일은 내일의 내가 받기로 했대요.",
  "의자도 이제 쉬고 싶대요.",
  "지금부터 하는 걱정에는 수당이 안 나와요.",
  "모니터가 꺼졌어요. 얼굴에 비친 사람, 고생했어요.",
  "저녁 메뉴 결재권은 전부 본인에게 있어요.",
  "오늘의 회의는 오늘에 두고 가요.",
  "가방이 가벼운 건 기분 탓이 아니에요. 일을 두고 왔거든요.",
  "양말 벗을 때까지가 퇴근이에요. 조심히 들어가요.",
  "내일 아침의 나에게 커피 한 잔만 부탁해 둘게요.",
];

/** 날짜마다 차례로 돌아간다. */
export const farewellOf = (date: string): string =>
  FAREWELLS[((daysBetween("2026-01-01", date) % FAREWELLS.length) + FAREWELLS.length) % FAREWELLS.length];

/** 공유할 때는 초까지 적지 않는다. */
function roughly(seconds: number): string {
  const total = Math.ceil(seconds / 60);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [hours > 0 && `${hours}시간`, minutes > 0 && `${minutes}분`].filter(Boolean).join(" ");
}

/**
 * 공유 글과 카드. 월급은 어떤 경우에도 넣지 않는다.
 * 금액을 고르지 않으면 물건 개수도 넣지 않는다. 물건값을 곱하면 금액이 나오기 때문이다.
 */
export function shareOf(earnings: Earnings, withAmount: boolean): { text: string; card: CardSpec } {
  const percent = Math.floor(earnings.progress * 100);
  const status = {
    off: { title: "오늘은 쉬는 날", line: "시계도 같이 쉬는 중이에요" },
    before: { title: "출근 전", line: `출근까지 ${roughly(earnings.secondsLeft)}, 아직 내 시간이에요` },
    working: { title: `퇴근까지 ${roughly(earnings.secondsLeft)}`, line: `오늘 근무 ${percent}% 완료` },
    done: { title: "오늘 근무 끝", line: "지금부터 하는 회사 생각은 무급이에요" },
  }[earnings.phase];
  const amount = withAmount ? `오늘 번 돈 ${formatWon(earnings.earned)}` : null;

  return {
    text: ["[딴짓오락실] 월급 시계", amount, status.title, status.line].filter(Boolean).join("\n"),
    card: {
      eyebrow: "월급 시계",
      // 시간 한가운데에서 줄이 바뀌지 않게 한다.
      title: withAmount ? formatWon(earnings.earned) : status.title.replace("까지 ", "까지\n"),
      score: withAmount ? status.title : status.line,
    },
  };
}

/** 금액을 가린 화면에 보여 줄 공유 글. 보내는 글은 그대로 두고 화면에서만 가린다. */
export const maskShareText = (text: string, earnings: Earnings): string =>
  text.replaceAll(formatWon(earnings.earned), MASKED_WON);
