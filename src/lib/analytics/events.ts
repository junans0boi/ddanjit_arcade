/** 방문 측정의 값 목록과 분류. 브라우저와 서버가 함께 쓴다. */
import { GAME_SLUGS, isGameSlug } from "../games.ts";

/** 어느 화면에서나 보내는 이벤트 */
const PAGE_EVENTS = ["pageview", "first", "return7"] as const;
/** 게임 이름과 함께만 보내는 이벤트 */
const GAME_EVENTS = ["start", "complete", "save", "share"] as const;
const EVENTS = [...PAGE_EVENTS, ...GAME_EVENTS] as const;
export const SOURCES = ["instagram", "kakao", "search", "direct", "other"] as const;

export type EventName = (typeof EVENTS)[number];
export type Source = (typeof SOURCES)[number];

export interface Hit {
  event: EventName;
  /** 콘텐츠 이름. 입력값이나 식별값을 넣지 않는다. */
  slug: string;
  source: Source;
}

/** home과 other까지가 받을 수 있는 이름의 전부다. */
const PAGES: readonly string[] = ["home", ...GAME_SLUGS, "about", "privacy", "terms", "contact", "other"];

/** 주소에서 콘텐츠 이름만 남긴다. 뒷부분과 모르는 주소는 버린다. */
export function slugFromPath(pathname: string): string {
  const [first = "home"] = pathname.split("/").filter(Boolean);
  return PAGES.includes(first) ? first : "other";
}

const hostMatches = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

export function detectSource(referrer: string, userAgent: string, ownHost: string): Source {
  if (/Instagram/i.test(userAgent)) return "instagram";
  if (/KAKAOTALK/i.test(userAgent)) return "kakao";

  let host = "";
  try {
    host = new URL(referrer).host;
  } catch {
    return "direct";
  }
  if (host === ownHost) return "direct";
  if (hostMatches(host, "instagram.com")) return "instagram";
  if (hostMatches(host, "kakao.com")) return "kakao";
  if (
    /^(www\.)?google\.[a-z.]+$/.test(host) ||
    /^(m\.)?search\.(naver\.com|daum\.net|yahoo\.com)$/.test(host) ||
    hostMatches(host, "bing.com") ||
    hostMatches(host, "duckduckgo.com")
  ) {
    return "search";
  }
  return "other";
}

/** API 본문 검사. 목록에 없는 이벤트나 이름이면 null */
export function parseHit(body: Record<string, unknown>): Hit | null {
  const event = EVENTS.find((value) => value === body.event);
  const source = SOURCES.find((value) => value === body.source);
  const slug = PAGES.find((value) => value === body.slug);
  if (!event || !source || !slug) return null;
  if (GAME_EVENTS.some((value) => value === event) && !isGameSlug(slug)) return null;
  return { event, source, slug };
}
