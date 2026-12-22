/** 보스 키의 판정 로직. 화면(components/boss)은 여기 결과만 따른다. */

/** 한글 조합을 끝낸 Esc가 한 번 더 들어오는 환경이 있어 이 시간 안의 Esc는 무시한다. */
const AFTER_COMPOSITION_MS = 100;

export interface KeyInput {
  key: string;
  keyCode: number;
  isComposing: boolean;
  repeat: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  timeStamp: number;
}

/** 이 키 입력으로 화면을 전환해야 하는가 */
export function isBossEscape(event: KeyInput, compositionEndedAt: number | null): boolean {
  if (event.key !== "Escape") return false;
  if (event.isComposing || event.keyCode === 229) return false;
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return false;
  return compositionEndedAt === null || event.timeStamp - compositionEndedAt >= AFTER_COMPOSITION_MS;
}

/** 모서리로 보는 정사각형 한 변(px) */
export const CORNER_SIZE = 64;
/** 연속 탭 사이의 최대 간격 */
const TAP_GAP_MS = 600;
/** 모서리에 있는 링크는 이만큼 기다려 보고, 이어서 두드리지 않으면 그때 연다. */
export const LINK_WAIT_MS = 350;
/** 이보다 오래 누르거나 많이 움직이면 탭이 아니라 길게 누르기·밀기다. */
const TAP_MAX_PRESS_MS = 500;
const TAP_MAX_MOVE_PX = 16;
const TAPS_NEEDED = 3;

export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export function cornerAt(x: number, y: number, width: number, height: number): Corner | null {
  const vertical = y <= CORNER_SIZE ? "top" : y >= height - CORNER_SIZE ? "bottom" : null;
  const horizontal = x <= CORNER_SIZE ? "left" : x >= width - CORNER_SIZE ? "right" : null;
  return vertical && horizontal ? `${vertical}-${horizontal}` : null;
}

export interface Press {
  x: number;
  y: number;
  time: number;
}

export function isTap(down: Press, up: Press): boolean {
  return up.time - down.time <= TAP_MAX_PRESS_MS && Math.hypot(up.x - down.x, up.y - down.y) <= TAP_MAX_MOVE_PX;
}

export interface TapRun {
  corner: Corner;
  count: number;
  time: number;
}

/**
 * 탭 하나를 반영한다. 같은 모서리를 이어서 세 번 두드리면 triggered.
 * corner가 null(모서리 밖, 버튼 위, 길게 누름)이면 이어 가던 횟수를 버린다.
 */
export function countTap(
  run: TapRun | null,
  corner: Corner | null,
  time: number,
): { run: TapRun | null; triggered: boolean } {
  if (!corner) return { run: null, triggered: false };
  const continued = run !== null && run.corner === corner && time - run.time <= TAP_GAP_MS;
  const count = continued ? run.count + 1 : 1;
  if (count >= TAPS_NEEDED) return { run: null, triggered: true };
  return { run: { corner, count, time }, triggered: false };
}
