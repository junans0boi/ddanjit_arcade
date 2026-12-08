/** 점심 룰렛 방의 제한값(D16)과 입력 정리. 브라우저와 서버가 함께 쓴다. */

export const ROOM_TTL_MS = 48 * 60 * 60 * 1000;
export const ROOMS_PER_IP_PER_DAY = 5;
export const MENUS_PER_ROOM = 50;
export const MENUS_PER_BROWSER = 5;
export const MENU_MAX_LENGTH = 20;
export const ROOM_NAME_MAX_LENGTH = 20;
export const DEFAULT_ROOM_NAME = "오늘 점심";
/** 브라우저 토큰을 바꿔 가며 넣는 것을 막는 상한. 회사 공유 IP를 고려해 넉넉하게 둔다. */
export const MENU_ADDS_PER_IP_PER_DAY = 300;
export const MIN_MENUS_TO_SPIN = 2;
/** 룰렛 애니메이션 길이 */
export const SPIN_MS = 4000;
/** 직전 룰렛이 모두의 화면에서 끝나기 전에는 다시 돌리지 않는다. */
export const SPIN_COOLDOWN_MS = SPIN_MS + 1000;
export const POLL_MS = 4000;

export const TOKEN_HEADER = "x-lunch-token";
export const KEY_HEADER = "x-lunch-key";

/** 브라우저 토큰·관리 키 모양 */
export const isToken = (value: unknown): value is string =>
  typeof value === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(value);

export interface MenuItem {
  id: number;
  name: string;
}

export interface SpinResult {
  /** 돌릴 때마다 1씩 커진다. */
  seq: number;
  /** 돌린 순간의 메뉴. 애니메이션은 이 목록으로 그린다. */
  items: MenuItem[];
  winnerId: number;
  spunAt: number;
}

export interface RoomView {
  name: string;
  expiresAt: number;
  isHost: boolean;
  items: (MenuItem & { mine: boolean })[];
  spin: SpinResult | null;
}

/** 줄바꿈·제어 문자·보이지 않는 문자를 걷어내고 공백을 하나로 줄인다. */
export function cleanLabel(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFC")
    .replace(/\s+/g, " ")
    // 이모지를 잇는 ZWJ(U+200D)만 남긴다.
    .replace(/(?!‍)[\p{Cc}\p{Cf}]/gu, "")
    .trim();
}

/** 화면에 보이는 글자가 하나라도 있는가 */
export const isVisible = (text: string) => /[\p{L}\p{N}\p{P}\p{S}]/u.test(text);

export const textLength = (text: string) => [...text].length;

/** 같은 메뉴인지 비교하는 값 */
export const menuKey = (name: string) => name.replace(/\s/g, "").toLowerCase();
