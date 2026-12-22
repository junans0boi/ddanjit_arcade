"use client";

import { useEffect } from "react";

/** 폰을 가운데 두고 이야기하는 동안 화면이 꺼지지 않게 한다. 지원하지 않는 브라우저에서는 아무 일도 없다. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let ended = false;

    // 탭이 숨으면 브라우저가 풀어 버리므로 돌아올 때 다시 건다.
    const request = async () => {
      if (document.hidden) return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (ended) void next.release();
        else lock = next;
      } catch {
        // 절전 모드 등으로 거절되면 기기 설정을 따른다.
      }
    };
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      ended = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, [active]);
}
