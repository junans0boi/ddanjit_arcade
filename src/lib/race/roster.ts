/** 이름 명단. 이 브라우저에만 남고 서버로 보내지 않는다. */

export const MIN_RUNNERS = 2;
export const MAX_RUNNERS = 12;
export const NAME_MAX = 8;
const RECENT_MAX = 3;

/** last: 꼴찌를 뽑는다, first: 1등을 뽑는다 */
export type PickMode = "last" | "first";

export interface Roster {
  names: string[];
  /** 길어서 줄인 이름이 있다 */
  cut: boolean;
  /** 같은 이름이라 숫자를 붙인 이름이 있다 */
  renamed: boolean;
  error: string | null;
}

const segmenter = new Intl.Segmenter("ko", { granularity: "grapheme" });
/** 제어 문자, 폭 없는 공백, 글 방향을 바꾸는 문자. 그림 글자를 잇는 문자(U+200D)는 둔다. */
const INVISIBLE = /[\u0000-\u0009\u000b-\u001f\u007f\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

export function parseRoster(text: string): Roster {
  const used = new Set<string>();
  let cut = false;
  let renamed = false;

  const written = text
    .replace(/\r\n?/g, "\n")
    .replace(INVISIBLE, " ")
    .split(/[\n,，、]/)
    .map((name) => name.trim().replace(/\s+/g, " "))
    .filter(Boolean)
    .map((name) => {
      const letters = Array.from(segmenter.segment(name), (part) => part.segment);
      if (letters.length <= NAME_MAX) return name;
      cut = true;
      return letters.slice(0, NAME_MAX).join("").trim();
    });

  const taken = new Set(written);
  const names = written.map((name) => {
    let unique = name;
    for (let n = 2; used.has(unique) || (unique !== name && taken.has(unique)); n++) unique = `${name}${n}`;
    if (unique !== name) renamed = true;
    used.add(unique);
    return unique;
  });

  return { names, cut, renamed, error: countError(names.length) };
}

function countError(count: number): string | null {
  if (count === 0) return "이름을 2명부터 넣어 주세요.";
  if (count < MIN_RUNNERS) return "혼자서는 못 달려요. 한 명 더 넣어 주세요.";
  if (count > MAX_RUNNERS) return `${MAX_RUNNERS}명까지 달릴 수 있어요. ${count - MAX_RUNNERS}명 빼 주세요.`;
  return null;
}

/** 이름 대신 번호로 채운 명단 */
export const numbered = (count: number): string => Array.from({ length: count }, (_, i) => `${i + 1}번`).join("\n");

export interface Setup {
  text: string;
  mode: PickMode;
  /** 최근에 달린 명단, 새것부터 */
  recents: string[][];
}

export const SETUP_KEY = "ddanjit:race";
export const EMPTY_SETUP: Setup = { text: "", mode: "last", recents: [] };

const isRoster = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length >= MIN_RUNNERS &&
  value.length <= MAX_RUNNERS &&
  value.every((name) => typeof name === "string");

export function parseSetup(data: unknown): Setup | null {
  if (typeof data !== "object" || data === null) return null;
  const { text, mode, recents } = data as Record<string, unknown>;
  return {
    text: typeof text === "string" ? text : "",
    mode: mode === "first" ? "first" : "last",
    recents: Array.isArray(recents) ? recents.filter(isRoster).slice(0, RECENT_MAX) : [],
  };
}

export function rememberRoster(recents: string[][], names: string[]): string[][] {
  const key = names.join("\n");
  return [names, ...recents.filter((roster) => roster.join("\n") !== key)].slice(0, RECENT_MAX);
}
