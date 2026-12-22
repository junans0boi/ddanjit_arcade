"use client";

import { useSyncExternalStore } from "react";
import { kstDate } from "./time.ts";

/** 자정을 넘기거나 잠든 기기가 깨어났을 때 날짜를 다시 읽는다. */
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 10_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** 오늘 KST 날짜. 정적으로 만든 화면이라 서버 렌더와 첫 그리기에서는 null이다. */
export function useToday(): string | null {
  return useSyncExternalStore<string | null>(
    subscribe,
    () => kstDate(),
    () => null,
  );
}
