/**
 * 오늘의 딴짓(하루 3판 퀘스트)과 도장판. 순수 로직만 둔다.
 * 기록은 이 브라우저(localStorage)에만 남고 서버로 보내지 않는다.
 */

/** 혼자 할 수 있고 "한 판"이 분명한 것만 퀘스트가 된다. 라이어게임·점심 룰렛은 여럿이 해야 해서 뺀다. */
export const QUEST_LABELS: Readonly<Record<string, string>> = {
  quiz: "오늘의 문제 풀기",
  typing: "타자 한 판",
  wordchain: "끝말잇기 한 판",
  players: "선수 한 명 맞히기 도전",
  ladder: "사다리·룰렛 한 번",
  salary: "월급 시계로 오늘 번 돈 보기",
};

export const QUESTS_PER_DAY = 3;
/** 이보다 오래된 도장은 버린다. 연속 일수 계산에는 충분하다. */
const KEEP_DAYS = 400;

export interface QuestState {
  /** done이 가리키는 KST 날짜 */
  day: string;
  /** 오늘 끝낸 콘텐츠 slug */
  done: string[];
  /** 도장을 받은 KST 날짜, 오름차순 */
  stamps: string[];
  /** 콘텐츠별 기록. 타자는 최고 타수, 선수는 맞힌 수 */
  records: Record<string, number>;
}

export const EMPTY_STATE: QuestState = { day: "", done: [], stamps: [], records: {} };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

/** 저장된 글을 읽는다. 깨졌거나 모르는 모양이면 빈 상태로 시작한다. */
export function parseState(raw: string | null): QuestState {
  if (!raw) return EMPTY_STATE;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_STATE;
  }
  if (typeof data !== "object" || data === null) return EMPTY_STATE;
  const { day, done, stamps, records } = data as Record<string, unknown>;
  const cleanRecords: Record<string, number> = {};
  if (typeof records === "object" && records !== null) {
    for (const [key, value] of Object.entries(records)) {
      if (typeof value === "number" && Number.isFinite(value) && value > 0) cleanRecords[key] = value;
    }
  }
  return {
    day: typeof day === "string" && DATE.test(day) ? day : "",
    done: isStrings(done) ? [...new Set(done)] : [],
    stamps: isStrings(stamps) ? [...new Set(stamps.filter((s) => DATE.test(s)))].sort() : [],
    records: cleanRecords,
  };
}

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const fromTime = (time: number) => new Date(time).toISOString().slice(0, 10);
const DAY_MS = 24 * 60 * 60 * 1000;

export const addDays = (date: string, days: number) => fromTime(toTime(date) + days * DAY_MS);

/** 날짜로 정해지는 간단한 난수. 같은 날에는 누구에게나 같은 퀘스트가 나온다. */
function seeded(date: string) {
  let seed = 2166136261;
  for (const char of date) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  return () => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507);
    seed = Math.imul(seed ^ (seed >>> 13), 3266489909);
    seed ^= seed >>> 16;
    return (seed >>> 0) / 4294967296;
  };
}

/**
 * 오늘의 퀘스트 3개. 열려 있는 콘텐츠만 쓴다.
 * 오늘의 문제가 열려 있으면 늘 첫 번째다. 나머지는 날짜로 섞어 고른다.
 */
export function questsFor(date: string, openSlugs: readonly string[]): string[] {
  const pool = Object.keys(QUEST_LABELS).filter((slug) => openSlugs.includes(slug));
  const fixed = pool.includes("quiz") ? ["quiz"] : [];
  const rest = pool.filter((slug) => slug !== "quiz");
  const random = seeded(date);
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [...fixed, ...rest].slice(0, QUESTS_PER_DAY);
}

/** 오늘 끝낸 목록. 날짜가 지났으면 비어 있다. */
export const doneToday = (state: QuestState, today: string) => (state.day === today ? state.done : []);

export interface Completion {
  state: QuestState;
  /** 이번 판이 오늘 퀘스트 하나를 새로 채웠는지 */
  progressed: boolean;
  /** 이번 판으로 오늘 도장을 받았는지 */
  stamped: boolean;
}

/** 한 판을 끝냈다. 오늘 퀘스트에 든 것이면 체크하고, 다 채우면 오늘 도장을 찍는다. */
export function complete(state: QuestState, slug: string, today: string, quests: readonly string[]): Completion {
  const done = doneToday(state, today);
  if (!quests.includes(slug) || done.includes(slug)) {
    return { state: state.day === today ? state : { ...state, day: today, done: [] }, progressed: false, stamped: false };
  }
  const nextDone = [...done, slug];
  const allDone = quests.every((quest) => nextDone.includes(quest));
  const stamped = allDone && !state.stamps.includes(today);
  const oldest = addDays(today, -KEEP_DAYS);
  const stamps = stamped ? [...state.stamps, today].filter((s) => s >= oldest).sort() : state.stamps;
  return { state: { ...state, day: today, done: nextDone, stamps }, progressed: true, stamped };
}

/** 기록 갱신. best는 더 큰 값만, add는 더한다. */
export function record(state: QuestState, slug: string, value: number, how: "best" | "add"): QuestState {
  if (!Number.isFinite(value) || value <= 0) return state;
  const old = state.records[slug] ?? 0;
  const next = how === "best" ? Math.max(old, value) : old + value;
  return next === old ? state : { ...state, records: { ...state.records, [slug]: next } };
}

/** 오늘까지 이어진 도장 일수. 오늘 아직 못 받았으면 어제까지를 센다. */
export function streak(stamps: readonly string[], today: string): number {
  const set = new Set(stamps);
  let day = set.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (set.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

export const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"] as const;

/** 오늘이 든 주의 월요일부터 일요일까지 날짜 */
export function weekOf(today: string): string[] {
  const weekday = (new Date(toTime(today)).getUTCDay() + 6) % 7; // 월요일 0
  const monday = addDays(today, -weekday);
  return WEEKDAYS.map((_, i) => addDays(monday, i));
}
