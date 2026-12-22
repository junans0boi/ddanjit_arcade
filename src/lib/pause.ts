"use client";

/** 게임을 멈춰야 하는 순간: 보스 화면이 떠 있거나 탭이 보이지 않을 때. */
import { useSyncExternalStore } from "react";

let bossOpen = false;
const bossListeners = new Set<() => void>();

/** 보스 키만 부른다. */
export function setBossOpen(open: boolean): void {
  if (bossOpen === open) return;
  bossOpen = open;
  bossListeners.forEach((listener) => listener());
}

export const isPaused = (): boolean => bossOpen || (typeof document !== "undefined" && document.hidden);

/** 멈춤 상태가 바뀔 때마다 새 상태를 넘긴다. 지금 상태는 isPaused()로 본다. */
export function subscribePause(fn: (paused: boolean) => void): () => void {
  let last = isPaused();
  const check = () => {
    const next = isPaused();
    if (next === last) return;
    last = next;
    fn(next);
  };
  bossListeners.add(check);
  document.addEventListener("visibilitychange", check);
  return () => {
    bossListeners.delete(check);
    document.removeEventListener("visibilitychange", check);
  };
}

/** 멈춰야 하면 true. 시간을 재거나 움직이는 화면은 이 값이 true인 동안 진행하지 않는다. */
export function usePaused(): boolean {
  return useSyncExternalStore(subscribePause, isPaused, () => false);
}
