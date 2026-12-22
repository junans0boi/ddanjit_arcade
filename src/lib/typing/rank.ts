import { MAX_CPM, type Score } from "./score.ts";

export interface Rank {
  title: string;
  /** 결과 화면의 한마디 */
  line: string;
  /** 이 직급이 되는 가장 낮은 분당 타수와 정확도 */
  cpm: number;
  accuracy: number;
  /** 인물의 옷 색 */
  color: string;
}

/**
 * 타수 구간의 근거(2026-12-22 확인). 공식 통계는 찾지 못했다. 측정 사이트가 적은 비공식 구간을 참고해 우리가 정한 값이다.
 * - tools.devcomma.com/calculators/typing-speed: 200타 미만 연습 단계, 200~299 보통, 300~399 준수, 400~499 빠름, 500 이상 매우 빠름.
 * - 타수를 세는 법은 braindetox.kr의 설명과 같다. 두벌식 자모를 풀어 세고 첫 입력부터 잰다.
 * "보통"에 주임과 대리, "준수"에 과장, "빠름"에 차장, "매우 빠름"에 부장부터를 두었다. 우리 판은 문장이 짧고 읽는 시간을 빼고
 * 재서 긴 글보다 높게 나오므로 구간의 시작보다 30타쯤 올려 잡았다. 이용자 분포가 쌓이면 다시 맞춘다.
 */
export const RANKS: readonly Rank[] = [
  {
    title: "출입증 없는 인턴",
    line: "아직 키보드보다 화장실 위치를 외우는 중이에요.",
    cpm: 0,
    accuracy: 0,
    color: "#8fa3c8",
  },
  {
    title: "검지 두 개로 버티는 사원",
    line: "손가락 둘이 일하고 나머지 여덟은 참관해요.",
    cpm: 120,
    accuracy: 0,
    color: "#5fb0a5",
  },
  {
    title: "넵만 빠른 주임",
    line: "“넵”은 0.3초, 그다음 문장은 생각할 시간이 필요해요.",
    cpm: 200,
    accuracy: 0,
    color: "#2f9c8a",
  },
  {
    title: "회의록 떠맡은 대리",
    line: "잘 친다고 소문나면 안 돼요. 이미 늦었지만요.",
    cpm: 270,
    accuracy: 85,
    color: "#3b7cff",
  },
  {
    title: "마감 5분 전의 과장",
    line: "평소엔 느긋한데 마감 앞에서는 손이 네 개로 보여요.",
    cpm: 340,
    accuracy: 88,
    color: "#5a62d8",
  },
  {
    title: "답장이 먼저 오는 차장",
    line: "보내기를 누르기도 전에 답장이 와 있어요.",
    cpm: 430,
    accuracy: 90,
    color: "#8a4bd6",
  },
  {
    title: "키보드로 말하는 부장",
    line: "타자 소리만 듣고도 팀 전체가 오늘 분위기를 알아요.",
    cpm: 530,
    accuracy: 93,
    color: "#4a4f63",
  },
  {
    title: "손이 안 보이는 이사",
    line: "키보드가 먼저 연차를 냈어요.",
    cpm: 660,
    accuracy: 95,
    color: "#b0405f",
  },
  {
    title: "전설의 총무",
    line: "회식 장소, 인원, 정산까지 한 문장에 끝내요. 회사는 이분이 굴려요.",
    cpm: 800,
    accuracy: 97,
    color: "#d08a12",
  },
];

/** 타수와 정확도 기준을 모두 넘긴 가장 높은 직급 */
export const rankOf = ({ cpm, accuracy }: Score): Rank =>
  RANKS.findLast((rank) => cpm >= rank.cpm && accuracy >= rank.accuracy) ?? RANKS[0];

/** 다음 직급까지 모자란 것. 가장 높은 직급이면 null */
export function nextHint(score: Score): string | null {
  const next = RANKS[RANKS.indexOf(rankOf(score)) + 1];
  if (!next) return null;
  if (score.cpm >= next.cpm) return `속도는 충분해요. 정확도 ${next.accuracy}%면 ${next.title}`;
  const accuracy = score.accuracy < next.accuracy ? `, 정확도 ${next.accuracy}%` : "";
  return `${next.title}까지 ${next.cpm - score.cpm}타${accuracy}`;
}

/** 공유 주소("?s=352")에 실린 상대의 타수. 쓸 수 없는 값이면 null */
export function challengeFrom(search: string): number | null {
  const value = new URLSearchParams(search).get("s") ?? "";
  const cpm = /^\d{1,4}$/.test(value) ? Number(value) : 0;
  return cpm > 0 && cpm <= MAX_CPM ? cpm : null;
}
