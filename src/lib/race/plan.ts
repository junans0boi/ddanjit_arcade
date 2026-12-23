/**
 * 레이스 연출. 결과에 속도를 끼워 맞추지 않는다.
 *
 * 1. 이름 없는 주자들이 사건을 겪으며 달리는 경기를 하나 만든다. 순위는 그 안에서 저절로 나온다.
 * 2. 볼 만한 경기(순위 변화, 막판 접전, 길이)가 나올 때까지 다시 만든다.
 * 3. 그 경기에서 k번째로 들어온 주자에게, 먼저 추첨해 둔 k등의 이름을 붙인다.
 *
 * 그래서 끝 순위는 늘 추첨과 같고, 정해진 사람만 이유 없이 느려지는 일이 없다.
 */
import { EVENT_KINDS, type EventIcon, type EventKind, GROUP_LINES, LIFT_LINES, type Pose, type ZoneId } from "../../content/race/events.ts";
import { realSeconds } from "./playback.ts";
import type { PickMode } from "./roster.ts";

/** 위치를 기록하는 간격(초) */
export const STEP = 1 / 30;
/** 달리기 시작해서 마지막 사람이 들어올 때까지, 화면에서 걸리는 시간(초) */
export const MIN_SECONDS = 20;
export const MAX_SECONDS = 34.5;
/** 한 화면에 모두 들어오는 앞뒤 거리. 길이 단위는 폭 375 화면의 1px */
export const MAX_SPREAD = 285;

const SPEED = 192;
const CAPACITY = Math.ceil(44 / STEP);
const SUSPENSE_SECONDS = 5;
/** 이만큼 붙어 있으면 누가 앞인지 말하기 어렵다. */
const NECK_AND_NECK = 30;

export interface Zone {
  id: ZoneId;
  from: number;
  to: number;
}

export interface RunnerEvent {
  runner: number;
  start: number;
  end: number;
  pose: Pose;
  icon: EventIcon;
  line: string;
}

export interface GroupEvent {
  start: number;
  end: number;
  line: string;
}

export interface RacePlan {
  mode: PickMode;
  length: number;
  zones: Zone[];
  /** 거리로 나갔을 때의 하늘 */
  sky: "sunset" | "night" | "rain";
  /** 사람마다 STEP 간격의 위치 */
  tracks: Float32Array[];
  /** 기록한 시간의 길이 */
  duration: number;
  /** 사람마다 결승선을 지난 시각 */
  finish: number[];
  /** 1등부터 꼴찌까지 사람 번호. 추첨한 그대로다. */
  order: number[];
  picked: number;
  /** 뽑힐 사람이 정해지는 시각: 1등이 들어온 때, 또는 꼴찌 바로 앞사람이 들어온 때 */
  decisive: number;
  events: RunnerEvent[];
  boss: GroupEvent | null;
  blackout: GroupEvent | null;
  /** 엘리베이터 문의 자리와, 사람마다 문이 닫혀 있는 시간 */
  lift: { x: number; closed: ({ start: number; end: number } | null)[] };
  /** 신호등이 있는 판에서만. green은 초록불로 바뀌는 시각 */
  light: { x: number; red: number; green: number; redLine: string; greenLine: string } | null;
}

type Rng = () => number;

/** 사람과 이어지기 전의 주자들. 번호는 주자 번호다. */
type Heat = Omit<RacePlan, "mode" | "order" | "picked" | "decisive">;

const pickOne = <T>(items: readonly T[], rng: Rng): T => items[Math.floor(rng() * items.length)];
const between = (from: number, to: number, rng: Rng) => from + (to - from) * rng();

/** 연출용 난수(mulberry32). 추첨에는 쓰지 않는다. */
export function seededRandom(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function eventsPerRunner(count: number): number {
  if (count <= 2) return 3.2;
  if (count <= 4) return 2.4;
  if (count <= 8) return 1.6;
  if (count <= CALM_UNTIL) return 1.2;
  // 사람이 많으면 한 사람에게 생기는 일을 줄여, 화면이 사건으로 덮이지 않게 한다.
  return Math.max(0.6, 1.2 - (count - CALM_UNTIL) * 0.035);
}

/** 이 인원까지는 무리를 따로 묶어 주지 않는다. */
const CALM_UNTIL = 12;

/**
 * 뒤처진 사람이 따라붙는 힘. 사람이 많을수록 맨 앞과 맨 뒤가 벌어지기 쉬워서,
 * 한 화면에 담기도록 조금 더 세게 당긴다. 누구에게나 똑같이 걸린다.
 */
const packPull = (count: number) => (count <= CALM_UNTIL ? 1 : 1 + (count - CALM_UNTIL) / 25);

/** 볼 만한 경기를 찾아 다시 만들어 보는 횟수. 사람이 많으면 한 번이 오래 걸리니 줄인다. */
const maxTries = (count: number) => (count <= CALM_UNTIL ? 500 : Math.round(6000 / count));

function runHeat(count: number, rng: Rng): Heat | null {
  const length = between(3900, 4500, rng);
  const edge = (share: number) => length * (share + between(-0.025, 0.025, rng));
  const [hall, lobby, street] = [edge(0.24), edge(0.46), edge(0.67)];
  const zones: Zone[] = [
    { id: "office", from: 0, to: hall },
    { id: "hall", from: hall, to: lobby },
    { id: "lobby", from: lobby, to: street },
    { id: "street", from: street, to: length },
  ];
  const zoneAt = (x: number): ZoneId => (x < hall ? "office" : x < lobby ? "hall" : x < street ? "lobby" : "street");
  const liftX = lobby - 30;
  const lightX = length - between(560, 680, rng);

  // 판의 큰 흐름
  const twist = rng();
  const bossAt = twist < 0.4 ? between(hall + 150, street - 300, rng) : Infinity;
  const blackoutAt = twist >= 0.4 && twist < 0.72 ? between(length * 0.12, lobby - 350, rng) : Infinity;
  const finale = rng();
  const hasLight = finale < 0.45;
  const lateTrouble = finale >= 0.45 && finale < 0.8;
  const weather = rng();
  const sky = weather < 0.45 ? "sunset" : weather < 0.75 ? "night" : "rain";

  // 주자마다 다른 것
  const wave = Array.from({ length: count }, () => ({
    a: between(0.5, 0.9, rng),
    b: between(1.1, 1.7, rng),
    pa: rng() * 7,
    pb: rng() * 7,
    size: between(0.03, 0.075, rng),
    react: between(0, 0.3, rng),
    dark: between(0.45, 1.1, rng),
    late: between(0, 0.35, rng),
    missesLift: rng() < 0.4,
    park: between(38, 118, rng),
  }));
  const triggers = wave.map(() => {
    const wanted = eventsPerRunner(count);
    const total = Math.floor(wanted) + (rng() < wanted % 1 ? 1 : 0);
    const span = (length * 0.82) / Math.max(1, total);
    return Array.from({ length: total }, (_, i) => length * 0.08 + span * (i + between(0.1, 0.9, rng)));
  });
  if (lateTrouble) {
    for (let i = 0; i < (count > 5 ? 2 : 1); i++) {
      const mine = triggers[Math.floor(rng() * count)];
      mine.push(between(length - 760, length - 380, rng));
      mine.sort((a, b) => a - b);
    }
  }

  const pull = packPull(count);
  const tracks = wave.map(() => new Float32Array(CAPACITY));
  const x = new Float64Array(count);
  const v = new Float64Array(count);
  const finish = new Array<number>(count).fill(0);
  const active: ({ kind: EventKind; end: number } | null)[] = wave.map(() => null);
  const surge = new Float64Array(count);
  const closed: Heat["lift"]["closed"] = wave.map(() => null);
  const events: RunnerEvent[] = [];
  const used = new Set<string>();
  let boss: GroupEvent | null = null;
  let blackout: GroupEvent | null = null;
  let red = -1;
  let green = Infinity;
  let settledAt = Infinity;
  let sample = 1;

  for (; sample < CAPACITY; sample++) {
    const now = sample * STEP;
    let mean = 0;
    let lead = 0;
    let tail = Infinity;
    for (let i = 0; i < count; i++) {
      mean += Math.min(x[i], length) / count;
      lead = Math.max(lead, x[i]);
      tail = Math.min(tail, x[i]);
    }
    // 한 화면에 담기지 않는 경기는 끝까지 달려 볼 필요가 없다.
    if (Math.min(lead, length) - tail > MAX_SPREAD) return null;
    if (!boss && mean > bossAt) boss = { start: now, end: now + between(1.7, 2.2, rng), line: pickOne(GROUP_LINES.boss, rng) };
    if (!blackout && mean > blackoutAt) {
      blackout = { start: now, end: now + between(1.6, 2.1, rng), line: pickOne(GROUP_LINES.blackout, rng) };
    }
    if (hasLight && red < 0 && lead > lightX - 260) {
      red = now;
      green = now + 1.45 + between(0.5, 1.3, rng);
    }
    const crowdEvent = (boss && now < boss.end + 0.5) || (blackout && now < blackout.end + 0.3);

    let parked = true;
    for (let i = 0; i < count; i++) {
      const me = wave[i];
      const done = finish[i] > 0;
      let target =
        SPEED *
        (1 + me.size * (Math.sin(now * me.a + me.pa) + Math.sin(now * me.b + me.pb))) *
        (1 + pull * Math.max(-0.1, Math.min(0.2, (mean - x[i]) / 750)));
      if (now < me.react) target = 0;
      // 마지막 직선에서는 모두 힘을 낸다.
      if (x[i] > length - 520) target *= 1.08;

      if (boss && now > boss.start + me.react && now < boss.end + me.late) target *= 0.36;
      if (blackout && now > blackout.start + me.late * 0.4 && now < blackout.end + me.react * 0.5) target *= me.dark;

      // 사건
      const current = active[i];
      if (current && now >= current.end) {
        active[i] = null;
        // 되돌아갔던 사람은 뛰어서 만회한다.
        surge[i] = now + (current.kind.pose === "back" ? 1.3 : 0.7);
      }
      const nearLift = x[i] > liftX - 230 && x[i] < liftX + 40;
      const nearLight = hasLight && x[i] > lightX - 280 && x[i] < lightX + 60;
      const mine = triggers[i];
      if (!done && !active[i] && mine.length > 0 && x[i] > mine[0]) {
        if (x[i] > mine[0] + 420) mine.shift();
        else if (!crowdEvent && !nearLift && !nearLight && now > surge[i]) {
          mine.shift();
          const behind = Math.max(0, Math.min(1, 0.5 + (mean - x[i]) / 200));
          const boost = rng() < 0.2 + 0.4 * behind;
          const zone = zoneAt(x[i]);
          const options = EVENT_KINDS.filter(
            (kind) => kind.zones.includes(zone) && kind.pace > 1 === boost && (!kind.rainOnly || sky === "rain"),
          );
          const fresh = options.filter((kind) => !used.has(kind.id));
          const kind = pickOne(fresh.length > 0 ? fresh : options, rng);
          used.add(kind.id);
          const end = now + kind.seconds * between(0.85, 1.15, rng);
          active[i] = { kind, end };
          events.push({ runner: i, start: now, end, pose: kind.pose, icon: kind.icon, line: pickOne(kind.lines, rng) });
        }
      }
      const event = active[i];
      if (event) target = event.kind.pace > 1 ? target * event.kind.pace : SPEED * event.kind.pace;
      else if (now < surge[i]) target *= 1.14;

      // 닫힌 문과 빨간불 앞에서는 미리 속도를 줄여 선다.
      if (me.missesLift && !closed[i] && !done && x[i] > liftX - 125 && x[i] < liftX) {
        const start = now;
        const end = now + between(1.05, 1.75, rng);
        closed[i] = { start, end };
        events.push({ runner: i, start, end, pose: "stop", icon: "door", line: pickOne(LIFT_LINES, rng) });
      }
      const shut = closed[i];
      if (shut && now < shut.end && x[i] < liftX) target = Math.min(target, brake(liftX - 26 - x[i]));
      if (red >= 0 && now < green + me.late && x[i] < lightX) target = Math.min(target, brake(lightX - 14 - x[i]));
      if (done) target = Math.min(SPEED, Math.max(0, (length + me.park - x[i]) * 2.6));

      const tau = target < v[i] ? 0.12 : 0.3;
      v[i] += (target - v[i]) * (1 - Math.exp(-STEP / tau));
      const before = x[i];
      x[i] = Math.max(0, x[i] + v[i] * STEP);
      tracks[i][sample] = x[i];
      if (!done) {
        if (x[i] >= length) finish[i] = now - STEP * ((x[i] - length) / (x[i] - before));
        else parked = false;
      }
    }
    if (parked && settledAt === Infinity) settledAt = now + 2;
    if (now >= settledAt) break;
  }
  if (sample >= CAPACITY) return null;

  return {
    length,
    zones,
    sky,
    tracks,
    duration: sample * STEP,
    finish,
    events,
    boss,
    blackout,
    lift: { x: liftX, closed },
    light:
      red < 0
        ? null
        : { x: lightX, red, green, redLine: pickOne(GROUP_LINES.red, rng), greenLine: pickOne(GROUP_LINES.green, rng) },
  };
}

/** 남은 거리에서 자연스럽게 멈출 수 있는 속도 */
const brake = (distance: number) => (distance <= 0 ? 0 : Math.sqrt(2 * 420 * distance));

export interface HeatReview {
  /** 화면에서 걸리는 시간 */
  seconds: number;
  spread: number;
  /** 첫 사람이 들어온 뒤로 결승선에서 가장 멀리 있던 거리 */
  lastSpread: number;
  /** 1등과 2등, 또는 꼴찌와 그 앞사람의 시간 차 */
  gap: number;
  /** 뽑히는 자리(맨 앞 또는 맨 뒤)의 주인이 바뀐 횟수 */
  changes: number;
  /** 그 자리가 마지막으로 바뀐 뒤 정해질 때까지 남은 시간 */
  lastChange: number;
  /** 정해지기 5초 전, 뽑힐 사람과 그 자리를 다투는 사람 사이의 거리 */
  distance: number;
}

/** 경기를 점수 매기지 않고 재기만 한다. 테스트도 이 값을 본다. */
export function review(heat: Pick<Heat, "tracks" | "finish" | "length">, mode: PickMode): HeatReview {
  const { tracks, finish, length } = heat;
  const count = tracks.length;
  const ranking = rankByFinish(finish);
  const [picked, rival] = mode === "last" ? [ranking[count - 1], ranking[count - 2]] : [ranking[0], ranking[1]];
  const decisive = mode === "last" ? finish[rival] : finish[picked];
  const firstIn = finish[ranking[0]];
  const lastIn = finish[ranking[count - 1]];
  const sign = mode === "last" ? -1 : 1;

  let spread = 0;
  let lastSpread = 0;
  let holder = -1;
  let changes = 0;
  let changedAt = 0;
  let distance = 0;
  const suspenseSample = Math.floor((decisive - SUSPENSE_SECONDS) / STEP);

  for (let s = Math.ceil(1.5 / STEP); s * STEP < lastIn; s++) {
    let min = Infinity;
    let max = -Infinity;
    let top = 0;
    for (let i = 0; i < count; i++) {
      const at = tracks[i][s];
      min = Math.min(min, at);
      max = Math.max(max, at);
      if (sign * at > sign * tracks[top][s]) top = i;
    }
    spread = Math.max(spread, Math.min(max, length) - min);
    if (s * STEP >= firstIn) lastSpread = Math.max(lastSpread, length - min);
    if (s * STEP >= decisive) continue;
    // 살짝 앞선 정도로는 바뀌었다고 세지 않는다.
    if (holder < 0) holder = top;
    else if (top !== holder && sign * (tracks[top][s] - tracks[holder][s]) > 4) {
      holder = top;
      changes++;
      changedAt = s * STEP;
    }
    if (s === suspenseSample) {
      let other = -Infinity;
      for (let i = 0; i < count; i++) if (i !== picked) other = Math.max(other, sign * tracks[i][s]);
      distance = Math.abs(sign * tracks[picked][s] - other);
    }
  }

  return {
    seconds: realSeconds(0, lastIn, decisive),
    spread,
    lastSpread,
    gap: Math.abs(finish[picked] - finish[rival]),
    changes,
    lastChange: holder === picked ? decisive - changedAt : 0,
    distance,
  };
}

const rankByFinish = (finish: number[]) => finish.map((_, i) => i).sort((a, b) => finish[a] - finish[b]);

/** 0이면 볼 만한 경기. 클수록 아쉽다. */
function flaw(result: HeatReview, wantsFlip: boolean): number {
  const over = (value: number, limit: number) => Math.max(0, value - limit);
  let total = 0;
  total += (over(MIN_SECONDS, result.seconds) + over(result.seconds, MAX_SECONDS)) * 100;
  total += over(result.spread, MAX_SPREAD) + over(result.lastSpread, 205);
  // 너무 붙으면 누가 이겼는지 눈으로 알 수 없고, 너무 벌어지면 싱겁다.
  total += over(0.05, result.gap) * 4000 + over(result.gap, 0.36) * 200;
  const flipped = result.lastChange <= SUSPENSE_SECONDS;
  if (!flipped && (wantsFlip || result.distance > NECK_AND_NECK)) total += 20 + result.distance / 4;
  total += over(3, result.changes) * 6;
  return total;
}

/** 추첨한 순위(1등부터 사람 번호)로 끝나는 경기를 만든다. */
export function planRace(order: readonly number[], mode: PickMode, rng: Rng): RacePlan {
  const count = order.length;
  // 막판에 늘 뒤집히면 "지금 꼴찌는 안전"이 되므로, 가끔은 끝까지 나란히 달린다.
  const wantsFlip = rng() < 0.65;
  let best: Heat | null = null;
  let bestFlaw = Infinity;
  const tries = maxTries(count);
  for (let i = 0; bestFlaw > 0 && (i < tries || best === null); i++) {
    const heat = runHeat(count, rng);
    if (!heat) continue;
    const found = flaw(review(heat, mode), wantsFlip);
    if (found < bestFlaw) [best, bestFlaw] = [heat, found];
  }
  return cast(best as Heat, order, mode);
}

/** k번째로 들어온 주자가 k등으로 추첨된 사람이 된다. */
function cast(heat: Heat, order: readonly number[], mode: PickMode): RacePlan {
  const ranking = rankByFinish(heat.finish);
  const runnerOf: number[] = [];
  ranking.forEach((slot, rank) => {
    runnerOf[slot] = order[rank];
  });
  const byRunner = <T>(items: T[]): T[] => {
    const out: T[] = [];
    items.forEach((item, slot) => {
      out[runnerOf[slot]] = item;
    });
    return out;
  };
  const finish = byRunner(heat.finish);
  const count = order.length;
  return {
    ...heat,
    mode,
    tracks: byRunner(heat.tracks),
    finish,
    events: heat.events.map((event) => ({ ...event, runner: runnerOf[event.runner] })),
    lift: { x: heat.lift.x, closed: byRunner(heat.lift.closed) },
    order: [...order],
    picked: mode === "last" ? order[count - 1] : order[0],
    decisive: mode === "last" ? finish[order[count - 2]] : finish[order[0]],
  };
}
