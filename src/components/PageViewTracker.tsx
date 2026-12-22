"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics/track";
import { nextVisit, parseVisit, VISIT_KEY } from "@/lib/analytics/visit";
import { readStored, writeStored } from "@/lib/storage";
import { kstDate } from "@/lib/time";

/** 첫 방문과 7일 안에 다시 온 것을 한 번씩만 보낸다. */
function trackVisit() {
  const before = readStored(VISIT_KEY, parseVisit, null);
  const { visit, event } = nextVisit(before, kstDate());
  // 저장이 막힌 브라우저는 올 때마다 첫 방문으로 보여 세지 않는다.
  if (event && writeStored(VISIT_KEY, visit)) track(event);
}

/** 주소가 바뀔 때마다 pageview 한 번 */
export function PageViewTracker() {
  const pathname = usePathname();
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (sent.current === pathname) return;
    sent.current = pathname;
    track("pageview");
    // 켜 둔 탭으로 다음 날 돌아온 사람도 화면을 옮길 때 센다.
    trackVisit();
  }, [pathname]);

  return null;
}
