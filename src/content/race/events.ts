/** 레이스 중에 생기는 일. 글은 "이름, 글" 꼴로 붙으므로 조사를 넣지 않는다. */

export type ZoneId = "office" | "hall" | "lobby" | "street";

/**
 * 몸짓. stop 멈춰 섬, bow 인사, slip 미끄러짐, back 되돌아감, chair 의자 타기, dash 전력 질주
 */
export type Pose = "stop" | "bow" | "slip" | "back" | "chair" | "dash";

export type EventIcon =
  | "mail" | "umbrella" | "phone" | "shoe" | "paper" | "coffee" | "pigeon" | "bun"
  | "card" | "chair" | "snack" | "hand" | "water" | "wind" | "bus" | "bolt" | "door";

export interface EventKind {
  id: string;
  zones: readonly ZoneId[];
  pose: Pose;
  icon: EventIcon;
  /** 평소 속도의 몇 배로 가는가. back은 음수 */
  pace: number;
  /** 몇 초 동안 */
  seconds: number;
  /** 비가 올 때만 */
  rainOnly?: boolean;
  lines: readonly string[];
}

export const EVENT_KINDS: readonly EventKind[] = [
  // 느려지는 일
  { id: "mail", zones: ["office"], pose: "stop", icon: "mail", pace: 0, seconds: 0.85, lines: ["하필 지금 메일 한 통", "'간단한 건데요' 메일 도착", "메일 답장 딱 한 줄만"] },
  { id: "printer", zones: ["office"], pose: "stop", icon: "paper", pace: 0, seconds: 0.85, lines: ["복사기에 종이가 걸렸어요", "서류를 와르르 쏟았어요"] },
  { id: "umbrella", zones: ["office", "hall", "lobby"], pose: "back", icon: "umbrella", pace: -0.75, seconds: 0.6, lines: ["두고 온 우산이 생각났어요", "아차, 우산!"] },
  { id: "charger", zones: ["hall"], pose: "back", icon: "bolt", pace: -0.75, seconds: 0.55, lines: ["충전기를 두고 왔어요", "모니터를 껐는지 확인하러 가요"] },
  { id: "snack", zones: ["hall"], pose: "stop", icon: "snack", pace: 0.08, seconds: 0.8, lines: ["탕비실 과자를 못 지나쳐요", "마지막 남은 약과 발견"] },
  { id: "bow", zones: ["hall", "lobby"], pose: "bow", icon: "hand", pace: 0.12, seconds: 0.8, lines: ["먼저 들어가 보겠습니다!", "인사가 길어져요", "수고하셨습니다!"] },
  { id: "phone", zones: ["hall", "lobby", "street"], pose: "stop", icon: "phone", pace: 0.18, seconds: 0.9, lines: ["'혹시 통화 되세요?'", "모르는 번호를 받아 버렸어요"] },
  { id: "card", zones: ["lobby"], pose: "stop", icon: "card", pace: 0, seconds: 0.85, lines: ["사원증이 안 보여요", "사원증 대신 교통카드를 찍었어요"] },
  { id: "shoe", zones: ["lobby", "street"], pose: "stop", icon: "shoe", pace: 0, seconds: 0.8, lines: ["신발 끈이 풀렸어요", "구두가 벗겨졌어요"] },
  { id: "floor", zones: ["lobby"], pose: "slip", icon: "water", pace: 0.3, seconds: 0.95, lines: ["방금 닦은 바닥에서 미끌", "대리석 바닥에 미끄러졌어요"] },
  { id: "bun", zones: ["street"], pose: "stop", icon: "bun", pace: 0.05, seconds: 0.8, lines: ["붕어빵 냄새에 발이 묶였어요", "팥이냐 슈크림이냐"] },
  { id: "pigeon", zones: ["street"], pose: "stop", icon: "pigeon", pace: 0.1, seconds: 0.8, lines: ["비둘기가 길을 안 비켜요", "비둘기와 눈이 마주쳤어요"] },
  { id: "puddle", zones: ["street"], pose: "slip", icon: "water", pace: 0.3, seconds: 0.95, rainOnly: true, lines: ["물웅덩이에 미끌", "빗길에 꽈당"] },
  // 빨라지는 일
  { id: "chair", zones: ["office"], pose: "chair", icon: "chair", pace: 1.6, seconds: 1.4, lines: ["바퀴 의자에 올라탔어요", "의자 타고 질주"] },
  { id: "bolt", zones: ["office", "hall"], pose: "dash", icon: "bolt", pace: 1.5, seconds: 1.3, lines: ["칼퇴 본능이 깨어났어요", "회의 잡히기 전에 전력 질주"] },
  { id: "coffee", zones: ["hall", "lobby"], pose: "dash", icon: "coffee", pace: 1.5, seconds: 1.3, lines: ["아메리카노 기운이 올라와요", "오후에 마신 커피가 이제 들어요"] },
  { id: "gate", zones: ["lobby"], pose: "dash", icon: "card", pace: 1.5, seconds: 1.2, lines: ["사원증을 한 번에 찍었어요", "회전문을 한 번에 통과했어요"] },
  { id: "bus", zones: ["street"], pose: "dash", icon: "bus", pace: 1.5, seconds: 1.3, lines: ["저 버스 놓치면 15분이에요", "곧 도착, 버스가 보여요"] },
  { id: "wind", zones: ["street"], pose: "dash", icon: "wind", pace: 1.5, seconds: 1.2, lines: ["뒤에서 바람이 밀어 줘요", "순풍을 탔어요"] },
];

/** 엘리베이터 문이 코앞에서 닫혔을 때 */
export const LIFT_LINES = ["엘리베이터를 놓쳤어요", "문이 코앞에서 닫혔어요", "닫힘 버튼을 누른 사람 누구예요"] as const;

/** 모두에게 생기는 일 */
export const GROUP_LINES = {
  boss: ["부장님이 지나가요. 다들 걷는 척!", "부장님 등장. 뛰면 안 돼요!"],
  blackout: ["정전! 앞이 안 보여요", "누가 불을 껐어요!"],
  red: ["빨간불! 모두 멈춰요", "신호등 앞에서 다시 한 줄"],
  green: ["초록불! 이제부터 진짜예요", "초록불! 마지막 직선이에요"],
} as const;
