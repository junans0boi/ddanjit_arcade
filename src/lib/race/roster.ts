/** 이름 명단. 이 브라우저에만 남고 서버로 보내지 않는다. */
import { parseTicket, type PickMode, type Ticket } from "./ticket.ts";

export const MIN_RUNNERS = 2;
export const MAX_RUNNERS = 30;
/** 이 인원부터는 한 사람씩 크게 그릴 자리가 없어 무리로 달린다: 작은 사람, 줄인 이름표. */
export const CROWD_FROM = 13;
export const NAME_MAX = 8;
/** 무리로 달릴 때 이름표에 적는 글자 수 */
export const TAG_MAX = 3;
const RECENT_MAX = 3;

/** last: 꼴찌를 뽑는다, first: 1등을 뽑는다 */
export type { PickMode } from "./ticket.ts";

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

const lettersOf = (name: string) => Array.from(segmenter.segment(name), (part) => part.segment);

/**
 * 무리 속 작은 이름표에 적을 이름들. 온전한 이름은 중계와 결과에 나온다.
 * 앞 세 글자가 겹치면("김민수", "김민수2", "김민수12") 끝의 번호나 끝 글자를 살려 구분한다("김민2", "김12").
 */
export function tagNames(names: readonly string[]): string[] {
  const used = new Set(names.filter((name) => lettersOf(name).length <= TAG_MAX));
  return names.map((name) => {
    const letters = lettersOf(name);
    if (letters.length <= TAG_MAX) return name;
    const number = /\d+$/.exec(name)?.[0] ?? "";
    const cuts = [
      letters.slice(0, TAG_MAX),
      number && number.length < TAG_MAX ? [...letters.slice(0, TAG_MAX - number.length), number] : [],
      [...letters.slice(0, TAG_MAX - 1), ...letters.slice(-1)],
      [...letters.slice(0, 1), ...letters.slice(1 - TAG_MAX)],
      letters.slice(-TAG_MAX),
    ].map((cut) => cut.join("").trim());
    const tag = cuts.find((cut) => cut && !used.has(cut)) ?? cuts[0];
    used.add(tag);
    return tag;
  });
}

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
      const letters = lettersOf(name);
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
  /** 마지막으로 달린 경주. 이 기기에서 다시 볼 수 있다. */
  last: LastRace | null;
}

export interface LastRace {
  names: string[];
  ticket: Ticket;
}

export const SETUP_KEY = "ddanjit:race";
export const EMPTY_SETUP: Setup = { text: "", mode: "last", recents: [], last: null };

const isRoster = (value: unknown): value is string[] =>
  Array.isArray(value) &&
  value.length >= MIN_RUNNERS &&
  value.length <= MAX_RUNNERS &&
  value.every((name) => typeof name === "string");

export function parseSetup(data: unknown): Setup | null {
  if (typeof data !== "object" || data === null) return null;
  const { text, mode, recents, last } = data as Record<string, unknown>;
  return {
    text: typeof text === "string" ? text : "",
    mode: mode === "first" ? "first" : "last",
    recents: Array.isArray(recents) ? recents.filter(isRoster).slice(0, RECENT_MAX) : [],
    last: parseLastRace(last),
  };
}

function parseLastRace(data: unknown): LastRace | null {
  if (typeof data !== "object" || data === null) return null;
  const { names, ticket } = data as Record<string, unknown>;
  if (!isRoster(names)) return null;
  const parsed = parseTicket(ticket, names.length);
  return parsed && { names, ticket: parsed };
}

export function rememberRoster(recents: string[][], names: string[]): string[][] {
  const key = names.join("\n");
  return [names, ...recents.filter((roster) => roster.join("\n") !== key)].slice(0, RECENT_MAX);
}
