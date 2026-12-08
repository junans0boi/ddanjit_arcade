/** 선수 이름 맞추기 규칙. 선수 목록과 난수를 받아서 쓴다. */
import type { Player } from "./types.ts";

export const MAX_ATTEMPTS = 5;

/** asOf 날짜의 만 나이. 두 날짜 모두 YYYY-MM-DD */
export function ageOn(birthDate: string, asOf: string): number {
  const years = Number(asOf.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return asOf.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

export interface Hint {
  label: string;
  value: string;
}

/** 여는 순서대로. 알아맞히기 쉬운 것일수록 뒤에 둔다. */
export function hintsFor(player: Player, asOf: string): Hint[] {
  return [
    { label: "국적", value: player.nationality },
    { label: "포지션", value: player.positions.join("·") },
    { label: "나이", value: `만 ${ageOn(player.birthDate, asOf)}세` },
    { label: "소속팀", value: player.team },
    { label: "이름 첫 글자", value: `${player.name[0]}…` },
  ];
}

export const normalizeName = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[\s.'’-]/g, "");

/** 성만 써도 되는 낱말에서 뺄 것 */
const COMMON_SUFFIXES = ["주니어", "주니오르"];

/** 입력한 이름에 해당하는 선수들. 성(마지막 낱말)만 쓴 입력은 한 명에게만 해당할 때 받는다. */
export function findPlayers(pool: readonly Player[], guess: string): Player[] {
  const key = normalizeName(guess);
  if (!key) return [];

  const exact = pool.filter((player) =>
    [player.name, ...player.aliases].some((name) => normalizeName(name) === key),
  );
  if (exact.length > 0) return exact;

  if (key.length < 2 || COMMON_SUFFIXES.includes(key)) return [];
  const bySurname = pool.filter((player) => {
    const words = player.name.split(" ");
    return words.length > 1 && normalizeName(words[words.length - 1]) === key;
  });
  return bySurname.length === 1 ? bySurname : [];
}

/** 정답이거나, 국적·포지션·나이·소속팀이 모두 같아 힌트로 가릴 수 없는 선수 */
export function isCorrect(guessed: readonly Player[], answer: Player, asOf: string): boolean {
  const key = (player: Player) => JSON.stringify(hintsFor(player, asOf).slice(0, 4));
  return guessed.some((player) => player.id === answer.id || key(player) === key(answer));
}

export type Attempt = "correct" | "wrong" | "skip";

export interface Round {
  answer: Player;
  attempts: Attempt[];
}

export const isSolved = (round: Round) => round.attempts.includes("correct");
export const isOver = (round: Round) => isSolved(round) || round.attempts.length >= MAX_ATTEMPTS;
/** 열린 힌트 수. 틀리거나 넘길 때마다 하나씩 늘어난다. */
export const openHintCount = (round: Round) =>
  isOver(round) ? MAX_ATTEMPTS : Math.min(MAX_ATTEMPTS, round.attempts.length + 1);

export const addAttempt = (round: Round, attempt: Attempt): Round =>
  isOver(round) ? round : { ...round, attempts: [...round.attempts, attempt] };

const EMOJI: Record<Attempt, string> = { correct: "🟩", wrong: "🟥", skip: "⬜" };

export const emojiRow = (attempts: readonly Attempt[]) => attempts.map((attempt) => EMOJI[attempt]).join("");

/** 정답 이름을 넣지 않아 친구에게 보내도 답이 새지 않는다. */
export function resultText(round: Round): string {
  const score = isSolved(round) ? `${round.attempts.length}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`;
  return `선수 이름 맞추기 ${score}\n${emojiRow(round.attempts)}`;
}

/** 이번 방문에서 안 나온 선수를 고른다. 모두 나왔으면 다시 전체에서 고른다. */
export function pickPlayer(
  pool: readonly Player[],
  seen: ReadonlySet<string>,
  random: () => number = Math.random,
): Player {
  const fresh = pool.filter((player) => !seen.has(player.id));
  const from = fresh.length > 0 ? fresh : pool;
  return from[Math.floor(random() * from.length)];
}
