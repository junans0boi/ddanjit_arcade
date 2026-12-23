/** 눈치의 규칙과 이 브라우저에 남기는 기록. 순수 로직만 둔다. */
import { QUESTIONS, type Question } from "../../content/nunchi/questions.ts";
import { DIFFERENT, type Reaction, SAME } from "../../content/nunchi/reactions.ts";
import { addDays, daysBetween, isDate } from "../time.ts";

export const NUNCHI_KEY = "ddanjit:nunchi";

/** 목록의 첫 질문이 나오는 날(KST) */
export const FIRST_DAY = "2026-12-26";

/** 답이 이보다 적은 날은 비율을 보여 주지 않는다. 적은 날도 오해하지 않게 사람 수를 늘 함께 적는다(D28). */
export const MIN_VOTERS = 10;

export type Side = "a" | "b";
export const isSide = (value: unknown): value is Side => value === "a" || value === "b";

/** 그날의 질문. 목록이 끝나면 처음부터 돈다. */
export function questionOf(day: string): Question {
  const n = daysBetween(FIRST_DAY, day) % QUESTIONS.length;
  return QUESTIONS[(n + QUESTIONS.length) % QUESTIONS.length];
}

/** 답을 마친 사람에게 바로 돌려주는 한마디. 같은 날 같은 답이면 늘 같다. */
export function reactionOf({ day, choice, guess }: Pick<Answer, "day" | "choice" | "guess">): Reaction {
  const list = choice === guess ? SAME : DIFFERENT;
  const n = daysBetween(FIRST_DAY, day) % list.length;
  return list[(n + list.length) % list.length];
}

/** 하루 집계. a와 b는 고른 사람 수, guessA는 다수가 a라고 예측한 사람 수 */
export type DayResult = { enough: false } | { enough: true; a: number; b: number; guessA: number };
export type OpenResult = Extract<DayResult, { enough: true }>;

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** 서버 응답과 저장값을 읽는다. 앞뒤가 맞지 않으면 null */
export function parseResult(data: unknown): DayResult | null {
  if (typeof data !== "object" || data === null) return null;
  const { enough, a, b, guessA } = data as Record<string, unknown>;
  if (enough === false) return { enough };
  if (enough !== true || !isCount(a) || !isCount(b) || !isCount(guessA)) return null;
  return a + b >= MIN_VOTERS && guessA <= a + b ? { enough, a, b, guessA } : null;
}

/** 더 많이 고른 쪽. 똑같으면 null */
export const majorityOf = ({ a, b }: OpenResult): Side | null => (a === b ? null : a > b ? "a" : "b");

/** 두 쪽을 더하면 늘 100이다. 한 표 차이도 50%로 보일 수 있어 사람 수를 함께 적는다. */
export function percents({ a, b }: OpenResult): Record<Side, number> {
  const first = Math.round((a / (a + b)) * 100);
  return { a: first, b: 100 - first };
}

/** 다수를 맞힌 사람의 비율. 동률이면 null */
export function hitPercent(result: OpenResult): number | null {
  const majority = majorityOf(result);
  if (!majority) return null;
  const total = result.a + result.b;
  return Math.round(((majority === "a" ? result.guessA : total - result.guessA) / total) * 100);
}

export interface Answer {
  day: string;
  choice: Side;
  guess: Side;
  /** 서버가 받았으면 true */
  sent: boolean;
  /** 결과를 열어 봤으면 true */
  opened: boolean;
}

/** few는 사람이 적어 접은 날 */
export type Outcome = "hit" | "miss" | "tie" | "few";

export function outcomeOf({ guess }: Pick<Answer, "guess">, result: DayResult): Outcome {
  if (!result.enough) return "few";
  const majority = majorityOf(result);
  return majority === null ? "tie" : majority === guess ? "hit" : "miss";
}

export interface NunchiState {
  /** 날짜 오름차순 */
  answers: Answer[];
  results: Record<string, DayResult>;
  /** 답하지 않고 지나친 날을 다음 날 맞혀 본 것. 가장 최근 하나만 둔다. */
  lateGuess: LateGuess | null;
}

/** 지난 질문의 다수를 뒤늦게 맞혀 본 것. 집계에도 예측 기록에도 넣지 않는다. */
export interface LateGuess {
  day: string;
  guess: Side;
}

export const EMPTY: NunchiState = { answers: [], results: {}, lateGuess: null };

/** 이만큼의 답만 남긴다. */
const KEEP = 14;

function parseAnswer(data: unknown): Answer | null {
  if (typeof data !== "object" || data === null) return null;
  const { day, choice, guess, sent, opened } = data as Record<string, unknown>;
  if (!isDate(day) || !isSide(choice) || !isSide(guess)) return null;
  return { day, choice, guess, sent: sent === true, opened: opened === true };
}

function parseLateGuess(data: unknown): LateGuess | null {
  if (typeof data !== "object" || data === null) return null;
  const { day, guess } = data as Record<string, unknown>;
  return isDate(day) && isSide(guess) ? { day, guess } : null;
}

const byDay = (x: Answer, y: Answer) => (x.day < y.day ? -1 : 1);

/** 저장값 읽기. 일부만 깨졌으면 그 부분만 버린다. */
export function parseState(data: unknown): NunchiState | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
  const { answers, results, lateGuess } = data as Record<string, unknown>;
  const byDate = new Map(
    (Array.isArray(answers) ? answers : []).flatMap((item) => {
      const answer = parseAnswer(item);
      return answer ? [[answer.day, answer] as const] : [];
    }),
  );
  return {
    answers: [...byDate.values()].sort(byDay).slice(-KEEP),
    results: Object.fromEntries(
      Object.entries(typeof results === "object" && results !== null ? results : {}).flatMap(([day, value]) => {
        const result = parseResult(value);
        return isDate(day) && result ? [[day, result]] : [];
      }),
    ),
    lateGuess: parseLateGuess(lateGuess),
  };
}

export const answerOn = (state: NunchiState, day: string): Answer | null =>
  state.answers.find((answer) => answer.day === day) ?? null;

/** 하루에 한 번만 답한다. 이미 답했으면 그대로 둔다. */
export function addAnswer(state: NunchiState, day: string, choice: Side, guess: Side): NunchiState {
  if (answerOn(state, day)) return state;
  const answers = [...state.answers, { day, choice, guess, sent: false, opened: false }].sort(byDay);
  return { ...state, answers: answers.slice(-KEEP) };
}

export const updateAnswer = (
  state: NunchiState,
  day: string,
  change: Partial<Pick<Answer, "sent" | "opened">>,
): NunchiState => ({
  ...state,
  answers: state.answers.map((answer) => (answer.day === day ? { ...answer, ...change } : answer)),
});

/** 받은 결과를 더하고, 답한 날과 어제가 아닌 것은 버린다. */
export function addResults(state: NunchiState, results: Record<string, DayResult>, today: string): NunchiState {
  const yesterday = addDays(today, -1);
  const all = { ...state.results, ...results };
  return {
    ...state,
    results: Object.fromEntries(Object.entries(all).filter(([day]) => day === yesterday || answerOn(state, day))),
  };
}

/** 아직 받지 않은 지난 결과의 날짜. 첫 질문 전날은 답한 사람에게만 있다. */
export function missingDays(state: NunchiState, today: string): string[] {
  const yesterday = addDays(today, -1);
  const days = new Set(state.answers.map((answer) => answer.day).filter((day) => day < today));
  if (yesterday >= FIRST_DAY) days.add(yesterday);
  return [...days].filter((day) => !state.results[day]).sort();
}

/** 어제 질문을 지나친 사람이 맞혀 볼 수 있는 어제 결과. guess가 null이면 아직 맞혀 보지 않았다. */
export interface CatchUp {
  day: string;
  result: OpenResult;
  majority: Side;
  guess: Side | null;
}

/** 어제 답한 사람, 사람이 적어 접은 날, 동률, 결과를 못 받은 날, 첫 질문 전날에는 없다. */
export function catchUpOf(state: NunchiState, today: string): CatchUp | null {
  const day = addDays(today, -1);
  const result = state.results[day];
  if (day < FIRST_DAY || answerOn(state, day) || !result?.enough) return null;
  const majority = majorityOf(result);
  if (!majority) return null;
  return { day, result, majority, guess: state.lateGuess?.day === day ? state.lateGuess.guess : null };
}

/** 오늘 질문에 답한 뒤에 한 번만 맞혀 본다. 맞혀 볼 것이 없으면 그대로 둔다. */
export function addLateGuess(state: NunchiState, today: string, guess: Side): NunchiState {
  const catchUp = catchUpOf(state, today);
  if (!catchUp || catchUp.guess || !answerOn(state, today)) return state;
  return { ...state, lateGuess: { day: catchUp.day, guess } };
}

export interface HistoryItem {
  answer: Answer;
  question: Question;
  result: DayResult;
  outcome: Outcome;
}

/** 결과를 아는 지난 답, 최근 것부터. 아직 열지 않은 어제 결과는 미리 알려 주지 않는다. */
export function historyOf(state: NunchiState, today: string): HistoryItem[] {
  const yesterday = addDays(today, -1);
  return state.answers
    .flatMap((answer) => {
      const result = state.results[answer.day];
      if (!result || answer.day >= today) return [];
      const outcome = outcomeOf(answer, result);
      if (answer.day === yesterday && !answer.opened && outcome !== "few") return [];
      return [{ answer, question: questionOf(answer.day), result, outcome }];
    })
    .reverse();
}

/** 최근 일곱 번의 예측 가운데 맞힌 수. 접은 날과 동률은 세지 않는다. */
export function recentRecord(history: readonly HistoryItem[]): { hits: number; total: number } {
  const recent = history.filter(({ outcome }) => outcome === "hit" || outcome === "miss").slice(0, 7);
  return { hits: recent.filter(({ outcome }) => outcome === "hit").length, total: recent.length };
}

/** 단톡방에 던지는 글. 내 답은 싣지 않는다. */
export const shareText = ({ text, a, b }: Question): string =>
  `[딴짓오락실] 오늘의 눈치\n${text}\n1) ${a}\n2) ${b}`;
