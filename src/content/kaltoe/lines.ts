/** 들켰을 때 하는 말. 한 줄에 다 들어가게 20자 안쪽으로 쓴다. 외모·성별·나이를 말하지 않는다. */
export const CAUGHT_LINES = [
  "김 대리, 잠깐만?",
  "어, 벌써 가?",
  "가방은 왜 들썩여?",
  "가기 전에 하나만!",
  "내일 회의 자료는?",
  "마침 잘 만났네!",
  "5분이면 되는데.",
  "저녁 먹고 갈까?",
  "이것만 보고 가.",
  "화장실 가는 거지?",
  "메일 하나만 보내 줘.",
  "간단한 거 하나 있는데.",
  "퇴근? 좋은 단어네.",
  "파일 이름이 최종_진짜최종?",
  "혹시 엑셀 잘해?",
  "나도 가고 싶다…",
] as const;

/** 같은 판에서 이어 들켜도 같은 말이 겹치지 않는다. */
export const caughtLine = (no: number, caught: number): string => {
  const index = (no * 5 + caught) % CAUGHT_LINES.length;
  return CAUGHT_LINES[(index + CAUGHT_LINES.length) % CAUGHT_LINES.length];
};
