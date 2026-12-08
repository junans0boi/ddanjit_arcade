"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
/** 저장소가 막힌 브라우저에서도 화면이 동작하도록 두는 대체 값 */
const memory = new Map<string, string>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string): string {
  const fallback = memory.get(key);
  if (fallback !== undefined) return fallback;
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/** localStorage 글 하나. 서버 렌더와 첫 그리기에서는 null, 저장한 것이 없으면 "". 서버로 보내지 않는다. */
export function useStoredValue(key: string): [string | null, (value: string) => void] {
  const value = useSyncExternalStore<string | null>(
    subscribe,
    () => read(key),
    () => null,
  );
  const store = useCallback(
    (next: string) => {
      try {
        window.localStorage.setItem(key, next);
        memory.delete(key);
      } catch {
        memory.set(key, next);
      }
      listeners.forEach((listener) => listener());
    },
    [key],
  );
  return [value, store];
}
