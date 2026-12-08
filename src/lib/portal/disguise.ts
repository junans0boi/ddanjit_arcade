/** 탭 제목 위장 옵션. 기본은 꺼짐이고 이 브라우저에만 저장한다. */

/** 위장에 쓰는 이름은 이 중립적인 이름 하나뿐이다. */
export const DISGUISE_TITLE = "문서1";

const KEY = "portal:disguise-title";
const listeners = new Set<() => void>();
/** 저장소를 못 쓰는 브라우저에서도 이번 방문 동안은 선택이 유지되게 한다. */
let fallback = false;

export function disguiseEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return fallback;
  }
}

export function setDisguiseEnabled(enabled: boolean): void {
  fallback = enabled;
  try {
    if (enabled) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // 사생활 보호 모드 등. fallback을 쓴다.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeDisguise(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
