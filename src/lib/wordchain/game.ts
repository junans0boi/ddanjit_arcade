/** 끝말잇기 규칙. 단어 목록과 난수를 받아서 쓰므로 그대로 테스트할 수 있다. */
import { startSyllables } from "./dueum.ts";

export const TURN_SECONDS = 30;

export interface Dictionary {
  has: (word: string) => boolean;
  /** 이 글자로 시작하는 단어들 */
  startingWith: (syllable: string) => readonly string[];
  words: readonly string[];
}

export function buildDictionary(list: readonly string[]): Dictionary {
  const set = new Set(list);
  const words = [...set];
  const byFirst = new Map<string, string[]>();
  for (const word of words) {
    const bucket = byFirst.get(word[0]);
    if (bucket) bucket.push(word);
    else byFirst.set(word[0], [word]);
  }
  return {
    words,
    has: (word) => set.has(word),
    startingWith: (syllable) => byFirst.get(syllable) ?? [],
  };
}

export const lastSyllable = (word: string) => word[word.length - 1];

/** previous 다음에 이을 수 있는, 아직 안 쓴 단어 */
export function continuations(dict: Dictionary, previous: string, used: ReadonlySet<string>): string[] {
  return startSyllables(lastSyllable(previous)).flatMap((syllable) =>
    dict.startingWith(syllable).filter((word) => !used.has(word)),
  );
}

export type Rejection = "shape" | "start" | "used" | "unknown" | "first";

/** 낼 수 있으면 null */
export function judge(
  dict: Dictionary,
  word: string,
  previous: string,
  used: ReadonlySet<string>,
): Rejection | null {
  if (!/^[가-힣]{2,}$/.test(word)) return "shape";
  if (!startSyllables(lastSyllable(previous)).includes(word[0])) return "start";
  if (used.has(word)) return "used";
  if (!dict.has(word)) return "unknown";
  return null;
}

const pick = <T>(items: readonly T[], random: () => number): T => items[Math.floor(random() * items.length)];

/**
 * 컴퓨터의 차례. 상대가 이을 수 있는 단어를 먼저 고르고, 그런 단어가 없을 때만 막다른 단어를 낸다.
 * 낼 단어가 없으면 null(컴퓨터의 패배).
 */
export function computerMove(
  dict: Dictionary,
  previous: string,
  used: ReadonlySet<string>,
  random: () => number = Math.random,
): string | null {
  const candidates = continuations(dict, previous, used);
  if (candidates.length === 0) return null;
  const open = candidates.filter((word) => continuations(dict, word, new Set([...used, word])).length > 0);
  return pick(open.length > 0 ? open : candidates, random);
}

/** 첫 단어는 이을 말이 넉넉한 것으로 고른다. */
export function openingWord(dict: Dictionary, random: () => number = Math.random): string {
  const easy = dict.words.filter((word) => continuations(dict, word, new Set([word])).length >= 5);
  return pick(easy.length > 0 ? easy : dict.words, random);
}

export interface Turn {
  by: "me" | "computer";
  word: string;
}

export type Outcome =
  /** 컴퓨터가 이을 말이 없음 */
  | "win"
  | "timeout"
  | "giveup";

export interface GameState {
  turns: Turn[];
  outcome: Outcome | null;
}

export const usedWords = (turns: readonly Turn[]) => new Set(turns.map((turn) => turn.word));

export function startGame(dict: Dictionary, random: () => number = Math.random): GameState {
  return { turns: [{ by: "computer", word: openingWord(dict, random) }], outcome: null };
}

/** 내 단어를 내고 컴퓨터가 바로 받는다. 거절되면 상태는 그대로다. */
export function play(
  dict: Dictionary,
  state: GameState,
  word: string,
  random: () => number = Math.random,
): { state: GameState; rejection: Rejection | null } {
  if (state.outcome) return { state, rejection: null };
  const previous = state.turns[state.turns.length - 1].word;
  const rejection = judge(dict, word, previous, usedWords(state.turns));
  if (rejection) return { state, rejection };

  const turns: Turn[] = [...state.turns, { by: "me", word }];
  // 첫 답으로 판을 끝낼 수는 없다.
  if (myWordCount(turns) === 1 && continuations(dict, word, usedWords(turns)).length === 0) {
    return { state, rejection: "first" };
  }
  const reply = computerMove(dict, word, usedWords(turns), random);
  if (reply === null) return { state: { turns, outcome: "win" }, rejection: null };
  return { state: { turns: [...turns, { by: "computer", word: reply }], outcome: null }, rejection: null };
}

export const myWordCount = (turns: readonly Turn[]) => turns.filter((turn) => turn.by === "me").length;
