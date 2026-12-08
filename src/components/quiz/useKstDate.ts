"use client";

import { useSyncExternalStore } from "react";
import { kstDate } from "@/lib/time";

function subscribe(listener: () => void) {
  const timer = window.setInterval(listener, 5000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

/** 지금의 KST 날짜. 자정이 지나면 화면이 바뀐다. 서버 렌더에서는 null */
export function useKstDate(): string | null {
  return useSyncExternalStore<string | null>(
    subscribe,
    () => kstDate(),
    () => null,
  );
}
