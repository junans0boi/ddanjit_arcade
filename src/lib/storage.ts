"use client";

/**
 * 이 브라우저에만 남기는 값(localStorage). 서버로 보내지 않는다.
 * 저장이 막힌 브라우저에서는 이번 방문 동안 메모리에 둔다. 키는 "ddanjit:<기능>"으로 짓는다.
 */
import { useCallback, useMemo, useSyncExternalStore } from "react";

/** 저장된 JSON을 검사해 값으로 바꾼다. 쓸 수 없으면 null을 돌려준다. */
export type Parse<T> = (data: unknown) => T | null;

const listeners = new Set<() => void>();
/** 저장하지 못한 값. 있으면 저장소보다 먼저 본다. */
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
  const kept = memory.get(key);
  if (kept !== undefined) return kept;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function decode<T>(raw: string | null, parse: Parse<T>, initial: T): T {
  if (raw === null) return initial;
  try {
    return parse(JSON.parse(raw)) ?? initial;
  } catch {
    return initial;
  }
}

const notify = () => listeners.forEach((listener) => listener());

export function readStored<T>(key: string, parse: Parse<T>, initial: T): T {
  return decode(readRaw(key), parse, initial);
}

/** 브라우저에 실제로 남았으면 true, 이번 방문에만 기억하면 false */
export function writeStored(key: string, value: unknown): boolean {
  const raw = JSON.stringify(value);
  let saved = true;
  try {
    localStorage.setItem(key, raw);
    memory.delete(key);
  } catch {
    memory.set(key, raw);
    saved = false;
  }
  notify();
  return saved;
}

export function removeStored(key: string): void {
  memory.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    // 막힌 저장소에는 지울 것도 없다.
  }
  notify();
}

/** 이 탭과 다른 탭에서 저장값이 바뀔 때 부른다. */
export function subscribeStored(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", listener);
  };
}

/**
 * const [value, setValue, ready] = useStored("ddanjit:race", parseRace, EMPTY);
 * 서버 렌더와 첫 그리기에서는 value가 initial이고 ready가 false다. 저장값에 따라 화면이 크게 달라지면 ready를 기다린다.
 * parse와 initial은 컴포넌트 밖에 둔다.
 */
export function useStored<T>(
  key: string,
  parse: Parse<T>,
  initial: T,
): [value: T, setValue: (next: T) => void, ready: boolean] {
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribeStored,
    () => readRaw(key),
    () => undefined,
  );
  const value = useMemo(() => decode(raw ?? null, parse, initial), [raw, parse, initial]);
  const setValue = useCallback((next: T) => void writeStored(key, next), [key]);
  return [value, setValue, raw !== undefined];
}
