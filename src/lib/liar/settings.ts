/** 설정 저장 형식. 진행 중인 판은 저장하지 않는다(D12). */
import {
  DEFAULT_SETTINGS,
  DISCUSSION_MINUTES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_MAX,
  type Settings,
} from "./game.ts";

export const SETTINGS_KEY = "ddanjit:liar:settings";

const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);

/** 저장된 글을 읽는다. 깨졌거나 범위를 벗어난 값은 기본값으로 바꾼다. */
export function parseSettings(text: string | null): Settings {
  let data: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(text ?? "");
    if (parsed && typeof parsed === "object") data = parsed as Record<string, unknown>;
  } catch {
    // 처음 방문이거나 깨진 값
  }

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
