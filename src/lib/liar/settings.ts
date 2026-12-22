/** 이 브라우저에 남기는 값: 설정과 최근 제시어. 진행 중인 판은 저장하지 않는다(D12). */
import {
  DEFAULT_SETTINGS,
  DISCUSSION_MINUTES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_MAX,
  RECENT_MAX,
  type Settings,
} from "./game.ts";

export const SAVED_KEY = "ddanjit:liar";

export interface Saved {
  settings: Settings;
  /** 최근에 나온 낱말, 오래된 것부터 */
  recent: string[];
}

export const EMPTY_SAVED: Saved = { settings: DEFAULT_SETTINGS, recent: [] };

const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

function parseSettings(value: unknown): Settings {
  const data = record(value);
  const { count, names, categoryId } = data;
  return {
    count:
      typeof count === "number" && Number.isInteger(count) && count >= MIN_PLAYERS && count <= MAX_PLAYERS
        ? count
        : DEFAULT_SETTINGS.count,
    names: Array.isArray(names)
      ? names.slice(0, MAX_PLAYERS).map((name) => (typeof name === "string" ? name.slice(0, NAME_MAX) : ""))
      : [],
    categoryId: typeof categoryId === "string" ? categoryId : DEFAULT_SETTINGS.categoryId,
    fool: bool(data.fool, DEFAULT_SETTINGS.fool),
    twoLiars: bool(data.twoLiars, DEFAULT_SETTINGS.twoLiars),
    reversal: bool(data.reversal, DEFAULT_SETTINGS.reversal),
    minutes: DISCUSSION_MINUTES.find((m) => m === data.minutes) ?? DEFAULT_SETTINGS.minutes,
  };
}

/** 범위를 벗어난 값은 항목마다 기본값으로 바꾼다. */
export function parseSaved(data: unknown): Saved {
  const { settings, recent } = record(data);
  return {
    settings: parseSettings(settings),
    recent: Array.isArray(recent)
      ? recent.filter((word): word is string => typeof word === "string").slice(-RECENT_MAX)
      : [],
  };
}
