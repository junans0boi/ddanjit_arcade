/** 라이어게임 규칙. 화면과 저장소 없이 계산한다. */
import type { WordCategory } from "../../content/liar/words.ts";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const NAME_MAX = 10;
export const TWO_LIARS_MIN_PLAYERS = 5;
export const RANDOM_CATEGORY = "random";
export const DISCUSSION_MINUTES = [3, 5] as const;

export interface Settings {
  count: number;
  /** 입력한 그대로의 이름. 비어 있으면 "참가자 N"으로 부른다. 인원을 줄여도 지우지 않는다. */
  names: string[];
  categoryId: string;
  fool: boolean;
  twoLiars: boolean;
  /** 지목된 라이어가 제시어를 맞히면 역전 */
  reversal: boolean;
  minutes: (typeof DISCUSSION_MINUTES)[number];
}

export const DEFAULT_SETTINGS: Settings = {
  count: 4,
  names: [],
  categoryId: RANDOM_CATEGORY,
  fool: false,
  twoLiars: false,
  reversal: true,
  minutes: 3,
};

export const defaultName = (index: number) => `참가자 ${index + 1}`;

export function playerNames(settings: Pick<Settings, "count" | "names">): string[] {
  return Array.from({ length: settings.count }, (_, i) => settings.names[i]?.trim() || defaultName(i));
}

/** 이름에 문제가 있으면 안내 문구, 없으면 null */
export function nameError(names: readonly string[]): string | null {
  if (names.some((name) => [...name].length > NAME_MAX)) return `이름은 ${NAME_MAX}자까지 쓸 수 있어요.`;
  const seen = new Set<string>();
  for (const name of names) {
    if (seen.has(name)) return `"${name}" 이름이 겹쳐요. 서로 다르게 적어 주세요.`;
    seen.add(name);
  }
  return null;
}

export const liarCount = (settings: Pick<Settings, "count" | "twoLiars">): number =>
  settings.twoLiars && settings.count >= TWO_LIARS_MIN_PLAYERS ? 2 : 1;

export interface Round {
  categoryId: string;
  categoryLabel: string;
  /** 시민의 제시어 */
  word: string;
  /** 바보 라이어 규칙일 때 라이어가 받는 다른 제시어, 아니면 null */
  foolWord: string | null;
  /** 라이어의 참가자 번호(0부터), 오름차순 */
  liars: number[];
}

/** 0 이상 1 미만의 난수 */
export type Random = () => number;

const pickIndex = (length: number, random: Random) => Math.min(length - 1, Math.floor(random() * length));

/**
 * 한 판을 나눠 준다. used에 든 낱말은 피하고, 카테고리의 낱말을 거의 다 썼으면 다시 전부에서 고른다.
 */
export function deal(
  settings: Settings,
  categories: readonly WordCategory[],
  random: Random = Math.random,
  used: ReadonlySet<string> = new Set(),
): Round {
  const category =
    categories.find((c) => c.id === settings.categoryId) ?? categories[pickIndex(categories.length, random)];
  let pool = category.words.filter((word) => !used.has(word));
  if (pool.length < 2) pool = [...category.words];

  const word = pool[pickIndex(pool.length, random)];
  let foolWord: string | null = null;
  if (settings.fool) {
    const others = pool.filter((other) => other !== word);
    foolWord = others[pickIndex(others.length, random)];
  }

  const seats = Array.from({ length: settings.count }, (_, i) => i);
  const liars: number[] = [];
  for (let n = liarCount(settings); n > 0; n--) {
    liars.push(...seats.splice(pickIndex(seats.length, random), 1));
  }
  liars.sort((a, b) => a - b);

  return { categoryId: category.id, categoryLabel: category.label, word, foolWord, liars };
}

/** 카드에 보일 내용. 바보 라이어는 자기가 라이어인 줄 모르도록 시민과 같은 모양이다. */
export type Card = { kind: "word"; word: string } | { kind: "liar" };

export function cardFor(round: Round, player: number): Card {
  if (!round.liars.includes(player)) return { kind: "word", word: round.word };
  return round.foolWord === null ? { kind: "liar" } : { kind: "word", word: round.foolWord };
}

/** 지목한 사람이 라이어 전원과 정확히 같아야 잡은 것이다. */
export function caughtAll(round: Round, accused: readonly number[]): boolean {
  const picked = new Set(accused);
  return picked.size === round.liars.length && round.liars.every((liar) => picked.has(liar));
}

export type Winner = "citizens" | "liars";

/** guessed: 지목된 라이어가 제시어를 맞혔는가. 역전 규칙을 끄면 보지 않는다. */
export function winner(caught: boolean, reversal: boolean, guessed: boolean): Winner {
  if (!caught) return "liars";
  return reversal && guessed ? "liars" : "citizens";
}
