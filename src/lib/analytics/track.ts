/** 브라우저에서 이벤트를 보낸다. 쿠키와 식별값을 쓰지 않는다. */
import type { GameSlug } from "../games.ts";
import { detectSource, type EventName, slugFromPath, type Source } from "./events.ts";

let source: Source | undefined;

/**
 * 예) track("start", "kaltoe"). slug를 비우면 현재 주소에서 정한다.
 * pageview·first·return7은 레이아웃이, complete는 finishGame이, share·save는 ShareActions가 보낸다.
 * 게임은 start만 직접 부른다. 실패는 조용히 무시한다.
 */
export function track(event: EventName, slug?: GameSlug): void {
  if (typeof window === "undefined") return;
  // 첫 호출 때의 유입 경로를 방문 내내 쓴다.
  source ??= detectSource(document.referrer, navigator.userAgent, window.location.host);
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, slug: slug ?? slugFromPath(window.location.pathname), source }),
    keepalive: true,
    referrerPolicy: "no-referrer",
  }).catch(() => {});
}
