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
  /** 입력한 그대로의 이름. 비어 있으면 "N번"으로 부른다. 인원을 줄여도 지우지 않는다. */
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

export const defaultName = (index: number) => `${index + 1}번`;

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
  /** 먼저 설명할 참가자 번호. 라이어와 상관없이 뽑으므로 힌트가 되지 않는다. */
  first: number;
}

/** 0 이상 1 미만의 난수 */
export type Random = () => number;

const pickIndex = (length: number, random: Random) => Math.min(length - 1, Math.floor(random() * length));

/**
 * 한 판을 나눠 준다. 최근에 나온 낱말은 피한다. 라이어의 다른 제시어는 헷갈리도록 같은 묶음에서 고른다.
 */
export function deal(
  settings: Settings,
  categories: readonly WordCategory[],
  random: Random = Math.random,
  recent: readonly string[] = [],
): Round {
  /** 최근 낱말을 뺀 것에서 고르고, 남는 것이 없으면 전부에서 고른다. */
  const pickWord = (words: readonly string[]) => {
    const fresh = words.filter((word) => !recent.includes(word));
    const pool = fresh.length > 0 ? fresh : words;
    return pool[pickIndex(pool.length, random)];
  };

  const category =
    categories.find((c) => c.id === settings.categoryId) ?? categories[pickIndex(categories.length, random)];
  const word = pickWord(category.words);
  const group = category.groups.find((words) => words.includes(word)) ?? category.words;
  const foolWord = settings.fool ? pickWord(group.filter((other) => other !== word)) : null;

  const seats = Array.from({ length: settings.count }, (_, i) => i);
  const liars: number[] = [];
  for (let n = liarCount(settings); n > 0; n--) {
    liars.push(...seats.splice(pickIndex(seats.length, random), 1));
  }
  liars.sort((a, b) => a - b);

  const first = pickIndex(settings.count, random);
  return { categoryId: category.id, categoryLabel: category.label, word, foolWord, liars, first };
}

/** 다시 나오지 않게 피하는 최근 낱말 수 */
export const RECENT_MAX = 60;

/** 이번 판의 낱말을 최근 목록 끝에 더한다. */
export const remember = (recent: readonly string[], round: Round): string[] =>
  [...recent, round.word, ...(round.foolWord === null ? [] : [round.foolWord])].slice(-RECENT_MAX);

/** 카드에 보일 내용. 바보 라이어는 자기가 라이어인 줄 모르도록 시민과 같은 모양이다. */
export type Card = { kind: "word"; word: string } | { kind: "liar" };

export function cardFor(round: Round, player: number): Card {
  if (!round.liars.includes(player)) return { kind: "word", word: round.word };
  return round.foolWord === null ? { kind: "liar" } : { kind: "word", word: round.foolWord };
}

/** 이보다 짧게 누르면 못 읽은 것으로 본다. */
export const MIN_LOOK_MS = 400;

export interface Look {
  heldMs: number;
  /** 스스로 손을 뗐으면 true. 전화, 보스 키, 창 전환으로 가려졌으면 false */
  released: boolean;
}

/** 카드가 가려진 뒤 할 일. 마지막 사람은 손을 떼면 바로 토론으로 간다. */
export function afterLook({ heldMs, released }: Look, isLast: boolean): "again" | "seen" | "discuss" {
  if (heldMs < MIN_LOOK_MS) return "again";
  return isLast && released ? "discuss" : "seen";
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

export const winnerLabel = (result: Winner): string => (result === "citizens" ? "시민 승리!" : "라이어 승리!");

/** 단톡방에 붙일 결과 글. 주소는 ShareActions가 붙인다. */
export function shareText(round: Round, names: readonly string[], result: Winner): string {
  return [
    "[딴짓오락실] 라이어게임",
    `${names.length}명 중 라이어: ${round.liars.map((i) => names[i]).join(", ")}`,
    `제시어: ${round.word}${round.foolWord === null ? "" : ` (라이어 카드: ${round.foolWord})`}`,
    winnerLabel(result),
  ].join("\n");
}
