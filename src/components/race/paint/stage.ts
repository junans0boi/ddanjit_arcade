/** 경기 한 판을 캔버스에 그린다. React와 상관없이 매 프레임 돈다. */
import type { EventIcon } from "@/content/race/events";
import { captionAt, makeCaptions } from "@/lib/race/captions";
import { type RacePlan, STEP } from "@/lib/race/plan";
import { rateAt, sampleTrack, slowness } from "@/lib/race/playback";
import { CROWD_FROM, tagNames } from "@/lib/race/roster";
import { isPaused } from "@/lib/pause";
import { type Backdrop, bakeBackdrop, WALL } from "./backdrop";
import { makeIcon } from "./icons";
import { BOSS_LOOK, drawRunner, INK, LOOKS, makeRunnerSprite, type Mood, type RunnerSprite, type RunnerState } from "./runner";

/** 출발 전 시계가 세 번 넘어가는 시간 */
const INTRO = 2.4;
/** 마지막 사람이 들어온 뒤 결과로 넘어가기까지 */
const OUTRO = 1.9;
const VIEW = 375;
/** 결승선이 화면에서 멈추는 자리 */
const GOAL_AT = 0.62;
const START_AT = 78;

const FLOORS = { office: "#f3dfc1", hall: "#a7b3dc", lobby: "#eceffb", street: "#565e80" } as const;
const SEAMS = { office: "#e2c9a3", hall: "#95a2d0", lobby: "#d5dbf2", street: "#6a7398" } as const;

export interface StageOptions {
  canvas: HTMLCanvasElement;
  caption: HTMLElement;
  plan: RacePlan;
  names: readonly string[];
  /** 순위가 바뀔 때. 0.3초에 한 번까지만 */
  onRanks?: (order: number[]) => void;
  onEnd: () => void;
}

interface Drawing {
  image: HTMLCanvasElement;
  w: number;
  h: number;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const ease = (value: number) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};

export function runStage({ canvas, caption, plan, names, onRanks, onEnd }: StageOptions): () => void {
  const ctx = canvas.getContext("2d", { alpha: false });
  const count = names.length;
  /** 무리 모드: 사람을 줄보다 크게 겹쳐 그리고, 이름표는 줄여서 옆에 단다. */
  const herd = count >= CROWD_FROM;
  const tags = herd ? tagNames(names) : [];
  const last = plan.mode === "last";
  const captions = makeCaptions(plan, names);
  const lastIn = plan.finish[plan.order[count - 1]];
  const rival = last ? plan.order[count - 2] : plan.order[1];
  const { picked, decisive } = plan;
  const font = getComputedStyle(canvas).fontFamily;
  const eventsOf = names.map((_, i) => plan.events.filter((event) => event.runner === i));
  /** 사람마다 끝 순위(0부터) */
  const rankOf: number[] = [];
  plan.order.forEach((runner, rank) => {
    rankOf[runner] = rank;
  });

  // 화면 크기에 따라 다시 만드는 것
  let width = 0;
  let height = 0;
  let dpr = 1;
  let scale = 1;
  let lane = 0;
  let wall = 0;
  let unit = 1;
  let backdrop: Backdrop | null = null;
  let sprites: RunnerSprite[] = [];
  let bossSprite: RunnerSprite | null = null;
  let labels = new Map<string, Drawing>();
  let icons = new Map<EventIcon, HTMLCanvasElement>();

  // 매 프레임 바뀌는 것
  let time = -INTRO;
  let clock = 0;
  let stamp = 0;
  let frame = 0;
  let offset = 0;
  let extreme = -1;
  let extremeSince = -1;
  let shownCaption = -2;
  let ranksKey = "";
  let ranksAt = 0;
  let ended = false;
  const at = new Float64Array(count);
  const speed = new Float64Array(count);
  const states: RunnerState[] = names.map(() => ({
    x: 0, y: 0, k: 1, phase: 0, swing: 0, tilt: 0, hop: 0, facing: 1, mood: "run", pose: "run",
  }));

  function layout() {
    const box = canvas.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    width = box.width;
    height = box.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    scale = width / VIEW;
    const wallMin = herd ? Math.max(76, height * 0.13) : Math.max(96, height * 0.16);
    lane = Math.min(128, (height - wallMin) / count);
    wall = height - lane * count;
    // 무리에서는 줄이 좁아도 사람이 점이 되지 않게, 윗줄에 겹쳐 가며 24px쯤은 지킨다.
    unit = (herd ? Math.max(lane * 0.9, Math.min(lane * 1.9, 24)) : Math.min(lane * 0.9, 118)) / 56;
    labels = new Map();
    icons = new Map();
    sprites = names.map((_, i) => makeRunnerSprite(LOOKS[i], (i === picked ? Math.max(unit * 1.25, 3.2) : unit * 1.25) * dpr));
    bossSprite = makeRunnerSprite(BOSS_LOOK, ((wall * 0.72) / 56) * dpr);
    backdrop = bakeBackdrop(plan, scale, wall, dpr, font);
    // 달리는 도중에 굽느라 끊기지 않도록 쓸 그림을 미리 만든다.
    for (let i = 0; i < count; i++) nameLabel(i);
    for (let rank = 1; rank <= count; rank++) rankLabel(rank);
    markLabel();
    if (herd) {
      for (let i = 0; i < count; i++) smallName(i);
      for (let rank = 1; rank <= count; rank++) smallRank(rank);
    }
    for (const event of plan.events) icon(event.icon);
  }

  const nameSize = () => (count >= 9 ? 13.5 : count >= 6 ? 15 : count >= 3 ? 17 : 19);

  /** 글자는 한 번만 그려 두고 그림으로 쓴다. */
  function label(text: string, color: string, fill: string, size: number): Drawing {
    const key = `${text}|${fill}|${size}`;
    const kept = labels.get(key);
    if (kept) return kept;
    const image = document.createElement("canvas");
    const pen = image.getContext("2d");
    const drawing = { image, w: 1, h: 1 };
    if (pen) {
      pen.font = `${size}px ${font}`;
      drawing.w = Math.ceil(pen.measureText(text).width + size * 0.8);
      drawing.h = Math.ceil(size * 1.36);
      // 막판에 당겨 보일 때를 위해 조금 크게 굽는다.
      const sharp = dpr * 1.4;
      image.width = drawing.w * sharp;
      image.height = drawing.h * sharp;
      pen.scale(sharp, sharp);
      pen.beginPath();
      pen.roundRect(0.75, 0.75, drawing.w - 1.5, drawing.h - 1.5, drawing.h * 0.32);
      pen.fillStyle = fill;
      pen.fill();
      pen.strokeStyle = INK;
      pen.lineWidth = 1.5;
      pen.stroke();
      pen.font = `${size}px ${font}`;
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillStyle = color;
      pen.fillText(text, drawing.w / 2, drawing.h / 2 + size * 0.04);
    }
    labels.set(key, drawing);
    return drawing;
  }

  const nameLabel = (i: number) => label(names[i], LOOKS[i].text, LOOKS[i].suit, nameSize());
  const rankLabel = (rank: number) => label(`${rank}등`, INK, "#ffffff", nameSize());
  const markLabel = () =>
    label(last ? "꼴찌" : "1등", last ? "#ffffff" : INK, last ? "#c62839" : "#ffd23f", nameSize());

  const smallSize = () => clamp(lane * 0.78, 8.5, 13);
  const smallName = (i: number) => label(tags[i], LOOKS[i].text, LOOKS[i].suit, smallSize());
  const smallRank = (rank: number) => label(`${rank}등`, INK, "#ffffff", smallSize());

  function icon(name: EventIcon): HTMLCanvasElement {
    let image = icons.get(name);
    if (!image) {
      image = makeIcon(name, iconSize() * dpr * 1.2);
      icons.set(name, image);
    }
    return image;
  }
  const iconSize = () => (herd ? clamp(lane * 1.5, 16, 26) : clamp(lane * 0.62, 26, 46));

  /** 위치와 몸짓을 정한다. */
  function pose(t: number) {
    for (let i = 0; i < count; i++) {
      const track = plan.tracks[i];
      const x = sampleTrack(track, t, STEP);
      at[i] = x;
      const v = (sampleTrack(track, t + STEP, STEP) - sampleTrack(track, t - STEP, STEP)) / (2 * STEP);
      speed[i] = v;
      const me = states[i];
      const pace = Math.abs(v) / 192;
      me.k = unit;
      me.phase = (x / 192) * 13 + i;
      me.swing = clamp(pace * 1.05, 0, 1.25);
      me.tilt = clamp((pace - 0.2) * 0.13, 0, 0.24);
      me.hop = 0;
      me.facing = v < -15 ? -1 : 1;
      me.pose = "run";
      me.mood = "run" as Mood;

      if (t < 0) {
        // 출발 자세
        me.tilt = 0.12 * ease((t + INTRO) / 1.5);
        me.phase = 1.2;
        me.swing = 0.5 * ease((t + INTRO) / 1.5);
      }
      if (plan.boss && t > plan.boss.start && t < plan.boss.end) {
        me.mood = "gasp";
        me.tilt = 0;
      }
      for (const event of eventsOf[i]) {
        if (t < event.start || t > event.end + 0.15) continue;
        const progress = (t - event.start) / (event.end - event.start);
        me.mood = "gasp";
        if (event.pose === "bow") {
          me.tilt = 0.85 * Math.sin(Math.PI * clamp(progress, 0, 1));
          me.mood = "happy";
        } else if (event.pose === "slip") {
          me.tilt = -1.35 * Math.sin(Math.PI * clamp(progress, 0, 1));
          me.hop = 9 * Math.sin(Math.PI * clamp(progress * 2, 0, 1));
          me.phase = clock * 16;
          me.swing = 1.1;
        } else if (event.pose === "chair") {
          me.pose = "sit";
          me.tilt = -0.08 + Math.sin(clock * 14) * 0.03;
          me.mood = "happy";
        } else if (event.pose === "dash") {
          me.mood = "happy";
          me.tilt = 0.3;
          me.swing = 1.4;
        }
      }
      if (t > plan.finish[i] + 0.15) {
        const isLoser = last && i === picked;
        me.mood = isLoser ? "gasp" : "happy";
        if (!isLoser && Math.abs(v) < 90) {
          me.pose = "cheer";
          me.hop = Math.abs(Math.sin(clock * 7 + i)) * (count > 8 ? 4 : 8);
        }
      }
    }
  }

  function leaderNow(t: number): number {
    if (t >= decisive) return picked;
    let best = 0;
    for (let i = 1; i < count; i++) if (last ? at[i] < at[best] : at[i] > at[best]) best = i;
    // 거의 나란할 때 표시가 깜빡이지 않게 한다.
    if (extreme >= 0 && best !== extreme) {
      if (Math.abs(at[best] - at[extreme]) < 3 || clock - extremeSince < 0.25) return extreme;
    }
    if (best !== extreme) extremeSince = clock;
    return best;
  }

  const footOf = (i: number) => wall + lane * (i + 1) - Math.max(3, lane * 0.07);

  function draw(t: number, dt: number) {
    if (!ctx || !backdrop) return;
    pose(t);
    let min = Infinity;
    let max = -Infinity;
    let mean = 0;
    for (let i = 0; i < count; i++) {
      min = Math.min(min, at[i]);
      max = Math.max(max, at[i]);
      mean += at[i] / count;
    }
    // 모두 보이도록 맨 앞과 맨 뒤의 가운데를 잡는다.
    const wanted = (min + max) / 2 - mean;
    offset += (wanted - offset) * (1 - Math.exp(-dt / 0.3));
    const cam = clamp(mean + offset - VIEW * 0.47, -START_AT, plan.length - VIEW * GOAL_AT);
    const toX = (x: number) => (x - cam) * scale;

    const calm = ease(slowness(t, decisive));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (calm > 0) {
      const top = Math.min(footOf(picked), footOf(rival)) - lane;
      const bottom = Math.max(footOf(picked), footOf(rival));
      const zoom = 1 + (clamp((height * 0.62) / (bottom - top), 1, 1.55) - 1) * calm;
      const fx = toX(plan.length - 24);
      const fy = clamp((top + bottom) / 2, wall * 0.5, height);
      ctx.translate(fx, fy);
      ctx.scale(zoom, zoom);
      ctx.translate(-fx, -fy);
    }

    drawFloor(ctx, cam, toX);
    backdrop.draw(ctx, cam * scale, width);
    drawBoss(ctx, t);
    drawLift(ctx, t, toX);
    drawLight(ctx, t, toX);

    const spot = ease((t - Math.max(plan.finish[picked], last ? 0 : lastIn) - 0.1) / 0.35);
    for (let i = 0; i < count; i++) {
      const me = states[i];
      me.x = toX(at[i]);
      me.y = footOf(i);
      if (speed[i] > 235 && t < plan.finish[i]) drawRush(ctx, me, i);
      // 가운데로 불려 나온 사람은 아래에서 따로 그린다.
      if (i !== picked || spot === 0) drawRunner(ctx, LOOKS[i], sprites[i], me);
    }
    if (plan.sky === "rain") drawRain(ctx, toX(plan.zones[3].from));
    drawDark(ctx, t);

    extreme = leaderNow(t);
    if (spot > 0) {
      ctx.fillStyle = `rgba(18,24,70,${0.66 * spot})`;
      ctx.fillRect(-width, -height, width * 3, height * 3);
    }
    for (let i = 0; i < count; i++) if (i !== extreme) drawTag(ctx, t, i, 1 - spot * 0.6);
    if (spot > 0) {
      // 뽑힌 사람이 화면 가운데로 커지며 나온다.
      const me = states[picked];
      const big = Math.max(unit, Math.min(width * 0.52, height * 0.42) / 56);
      me.x += (width / 2 - me.x) * spot;
      me.y += (wall + (height - wall) * 0.72 - me.y) * spot;
      me.k = unit + (big - unit) * spot;
      drawRunner(ctx, LOOKS[picked], sprites[picked], me);
    }
    if (extreme >= 0) drawTag(ctx, t, extreme, 1);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (t < 1.3) drawClock(ctx, t);
    if (!last && t > decisive) drawConfetti(ctx, t - decisive);
  }

  function drawFloor(ctx: CanvasRenderingContext2D, cam: number, toX: (x: number) => number) {
    for (const [i, zone] of plan.zones.entries()) {
      const from = i === 0 ? -20 : Math.max(-20, toX(zone.from));
      const to = i === plan.zones.length - 1 ? width + 20 : Math.min(width + 20, toX(zone.to));
      if (to <= from) continue;
      ctx.fillStyle = FLOORS[zone.id];
      ctx.fillRect(from, wall, to - from, height - wall + 1);
      ctx.fillStyle = SEAMS[zone.id];
      // 무리에서는 줄 사이 금을 긋지 않는다. 촘촘한 줄무늬가 사람보다 먼저 보인다.
      if (!herd) for (let n = 1; n < count; n++) ctx.fillRect(from, wall + lane * n - 1, to - from, 1.5);
      const gap = zone.id === "street" ? 90 : 60;
      for (let x = Math.ceil((cam - 10) / gap) * gap; toX(x) < to; x += gap) {
        if (toX(x) < from) continue;
        if (zone.id === "street") {
          for (let n = herd ? 1 : 0; n < count; n += herd ? 3 : 1) ctx.fillRect(toX(x), wall + lane * (n + 0.5), 30 * scale, 2.5);
        } else ctx.fillRect(toX(x), wall, 1.5, height - wall);
      }
      if (i > 0) {
        ctx.fillStyle = "#55608f";
        ctx.fillRect(toX(zone.from) - 5, wall, 10, height - wall);
      }
    }
    // 출발선과 결승선
    const start = toX(18);
    if (start > -10) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(start, wall, 5, height - wall);
    }
    const goal = toX(plan.length);
    if (goal < width + 30) {
      const cell = clamp(lane / 4, 6, 12);
      for (let y = wall, row = 0; y < height; y += cell, row++) {
        for (let column = 0; column < 3; column++) {
          ctx.fillStyle = (row + column) % 2 ? INK : "#ffffff";
          ctx.fillRect(goal + column * cell, y, cell, Math.min(cell, height - y));
        }
      }
    }
    ctx.fillStyle = "rgba(20,28,79,.22)";
    ctx.fillRect(-20, wall, width + 40, 4);
  }

  function drawBoss(ctx: CanvasRenderingContext2D, t: number) {
    const event = plan.boss;
    if (!event || !bossSprite || t < event.start - 0.5 || t > event.end + 0.5) return;
    const progress = (t - event.start + 0.5) / (event.end - event.start + 1);
    drawRunner(ctx, BOSS_LOOK, bossSprite, {
      x: width * (1.12 - 1.24 * progress), y: wall - 2, k: (wall * 0.72) / 56,
      phase: clock * 7, swing: 0.45, tilt: 0, hop: 0, facing: -1, mood: "run", pose: "run",
    });
  }

  function drawLift(ctx: CanvasRenderingContext2D, t: number, toX: (x: number) => number) {
    const w = unit * 50;
    const left = toX(plan.lift.x) - w * 0.12;
    if (left > width + 10 || left + w < -10) return;
    const h = Math.min(lane - 3, unit * 60);
    for (let i = 0; i < count; i++) {
      const bottom = footOf(i) + 2;
      const shut = plan.lift.closed[i];
      const open = shut ? clamp(Math.max((shut.start + 0.22 - t) / 0.22, (t - shut.end + 0.12) / 0.25), 0, 1) : 1;
      ctx.fillStyle = "#46507f";
      ctx.fillRect(left - 5, bottom - h, w + 10, h);
      ctx.fillStyle = "#ffe9a8";
      ctx.fillRect(left, bottom - h + 5, w, h - 5);
      const panel = (w / 2) * (1 - open * 0.86);
      ctx.fillStyle = "#c9d2ee";
      ctx.fillRect(left, bottom - h + 5, panel, h - 5);
      ctx.fillRect(left + w - panel, bottom - h + 5, panel, h - 5);
      ctx.fillStyle = INK;
      ctx.fillRect(left + panel - 1, bottom - h + 5, 1.5, h - 5);
      ctx.fillRect(left + w - panel, bottom - h + 5, 1.5, h - 5);
      ctx.fillStyle = open > 0.5 ? "#7fe0ae" : "#ff4d5e";
      ctx.fillRect(left + w / 2 - 5, bottom - h + 1, 10, 3);
    }
  }

  function drawLight(ctx: CanvasRenderingContext2D, t: number, toX: (x: number) => number) {
    if (!plan.light) return;
    const x = toX(plan.light.x);
    if (x > width + 60 || x < -90 * scale) return;
    const go = t >= plan.light.green;
    ctx.fillStyle = "#3b4266";
    ctx.fillRect(x + 6, wall, 62 * scale, height - wall);
    ctx.fillStyle = "#f4f6ff";
    for (let n = 0; n < 4; n++) {
      if (herd) ctx.fillRect(x + (12 + n * 15) * scale, wall + 5, 8 * scale, height - wall - 8);
      else for (let i = 0; i < count; i++) ctx.fillRect(x + (12 + n * 15) * scale, wall + lane * i + 3, 8 * scale, lane - 6);
    }
    ctx.fillStyle = go ? "#43d98b" : "#ff4d5e";
    ctx.fillRect(x, wall, 6, height - wall);

    const q = wall / WALL;
    const cx = x + 34 * scale;
    ctx.fillStyle = "#8d99cf";
    ctx.fillRect(cx - 3 * q, 60 * q, 6 * q, wall - 60 * q);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.roundRect(cx - 17 * q, 6 * q, 34 * q, 62 * q, 6 * q);
    ctx.fill();
    for (const [lampY, on, color] of [[22, !go, "#ff4d5e"], [52, go, "#43d98b"]] as const) {
      ctx.fillStyle = on ? color : "#39426f";
      ctx.beginPath();
      ctx.arc(cx, lampY * q, 12 * q, 0, Math.PI * 2);
      ctx.fill();
      if (!on) continue;
      // 색만으로 알리지 않는다: 선 사람과 걷는 사람
      ctx.strokeStyle = "#ffffff";
      ctx.lineCap = "round";
      ctx.lineWidth = 2.6 * q;
      const spread = go ? 4.5 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx, (lampY - 2) * q);
      ctx.lineTo(cx, (lampY + 2) * q);
      ctx.lineTo(cx - spread * q, (lampY + 8) * q);
      ctx.moveTo(cx, (lampY + 2) * q);
      ctx.lineTo(cx + spread * q, (lampY + 8) * q);
      ctx.moveTo(cx, (lampY - 6.5) * q);
      ctx.lineTo(cx, (lampY - 6.4) * q);
      ctx.stroke();
    }
  }

  function drawRush(ctx: CanvasRenderingContext2D, me: RunnerState, i: number) {
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2, unit * 2.4);
    ctx.beginPath();
    for (let n = 0; n < 3; n++) {
      const shift = (clock * 5 + n * 0.37 + i * 0.21) % 1;
      const y = me.y - unit * (12 + n * 13);
      const x = me.x - unit * (24 + shift * 16);
      ctx.moveTo(x, y);
      ctx.lineTo(x - unit * (10 + 8 * (1 - shift)), y);
    }
    ctx.stroke();
  }

  function drawRain(ctx: CanvasRenderingContext2D, from: number) {
    if (from > width) return;
    const left = Math.max(0, from);
    ctx.strokeStyle = "rgba(214,232,255,.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let n = 0; n < 46; n++) {
      const fall = (clock * (1.5 + (n % 5) * 0.12) + n * 0.618) % 1;
      const x = ((n * 97.3 + 1000 - fall * 60) % (width + 40)) - 10;
      if (x < left) continue;
      const y = fall * (height + 40) - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
  }

  function drawDark(ctx: CanvasRenderingContext2D, t: number) {
    const event = plan.blackout;
    if (!event || t < event.start || t > event.end + 0.2) return;
    const edge = Math.min((t - event.start) / 0.08, (event.end + 0.2 - t) / 0.2, 1);
    // 꺼지기 직전에 한 번 깜빡인다.
    const flicker = t - event.start > 0.16 && t - event.start < 0.28 ? 0.35 : 1;
    ctx.fillStyle = `rgba(10,14,50,${0.9 * edge * flicker})`;
    ctx.fillRect(-10, -10, width + 20, height + 20);
    if (edge < 1) return;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    for (const me of states) {
      const blink = (clock * 1.7 + me.y) % 1 < 0.08 ? 0.15 : 1;
      for (const dx of [3, 9]) {
        ctx.moveTo(me.x + dx * unit + 2.6 * unit, me.y - 32 * unit);
        ctx.ellipse(me.x + dx * unit, me.y - 32 * unit, 2.6 * unit, 3.2 * unit * blink, 0, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }

  /** 이름표, 자리 표시, 사건 그림 */
  function drawTag(ctx: CanvasRenderingContext2D, t: number, i: number, alpha: number) {
    const me = states[i];
    const done = t >= plan.finish[i];
    const marked = i === extreme && t > 1.2;
    ctx.globalAlpha = alpha;
    if (herd && !marked) {
      // 줄인 이름표를 제 줄 안에서 등 뒤에 단다. 뒤에 자리가 없으면 앞에 단다.
      const name = smallName(i);
      const mark = done ? smallRank(rankOf[i] + 1) : null;
      const total = name.w + (mark ? mark.w - 2 : 0);
      const behind = me.x - me.k * 15 - total;
      const left = behind >= 2 ? behind : Math.min(me.x + me.k * 15, width - total - 2);
      const top = me.y - me.k * 14 - name.h / 2;
      if (mark) ctx.drawImage(mark.image, left, top, mark.w, mark.h);
      ctx.drawImage(name.image, left + total - name.w, top, name.w, name.h);
    } else {
      // 무리에서도 지금 뽑힐 자리에 있는 사람만은 온전한 이름을 머리 위에 크게 단다.
      const name = nameLabel(i);
      const mark = marked ? markLabel() : done ? rankLabel(rankOf[i] + 1) : null;
      const total = name.w + (mark ? mark.w - 3 : 0);
      const left = clamp(me.x - total / 2, 3, width - total - 3);
      const top = Math.max(me.y - me.k * 51 - name.h * 0.86, 2);
      if (mark) ctx.drawImage(mark.image, left, top, mark.w, mark.h);
      ctx.drawImage(name.image, left + total - name.w, top, name.w, name.h);
    }

    if (!done) {
      for (const event of eventsOf[i]) {
        if (t < event.start || t > event.end + 0.35) continue;
        const pop = Math.min(1.12, (t - event.start) / 0.1) * (t > event.end + 0.2 ? (event.end + 0.35 - t) / 0.15 : 1);
        const w = iconSize() * pop;
        const x = clamp(me.x + unit * 30 + iconSize() / 2, 0, width - iconSize() / 2 - 2);
        ctx.drawImage(icon(event.icon), x - w / 2, me.y - unit * 30 - w / 2, w, w);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawClock(ctx: CanvasRenderingContext2D, t: number) {
    const text = t >= 0 ? "18:00:00 퇴근!" : `17:59:${57 + Math.min(2, Math.floor((t + INTRO) / (INTRO / 3)))}`;
    const drawing = label(text, "#ffd23f", INK, Math.min(40, width * 0.105));
    const beat = t >= 0 ? 1 + 0.18 * Math.max(0, 1 - t * 5) : 1;
    ctx.globalAlpha = t > 1 ? (1.3 - t) / 0.3 : 1;
    const w = drawing.w * beat;
    const h = drawing.h * beat;
    ctx.drawImage(drawing.image, (width - w) / 2, wall / 2 - h / 2, w, h);
    ctx.globalAlpha = 1;
  }

  function drawConfetti(ctx: CanvasRenderingContext2D, since: number) {
    const colors = ["#ffd23f", "#ff4d5e", "#7fe0ae", "#6fd6f5", "#ffffff"];
    for (let n = 0; n < 60; n++) {
      const delay = (n % 12) * 0.05;
      const life = since - delay;
      if (life < 0) continue;
      const x = ((n * 73.7) % width) + Math.sin(life * 4 + n) * 12;
      const y = -20 + life * (150 + (n % 7) * 34);
      if (y > height) continue;
      ctx.fillStyle = colors[n % 5];
      ctx.fillRect(x, y, 7, 7 * Math.abs(Math.cos(life * 7 + n)) + 2);
    }
  }

  function updateCaption(t: number) {
    const settled = t > (last ? plan.finish[picked] : decisive) + 0.1;
    const index = settled ? captions.length : captionAt(captions, t);
    if (index === shownCaption) return;
    shownCaption = index;
    const text = settled ? `${last ? "꼴찌는" : "1등은"} ${names[picked]}!` : (captions[index]?.text ?? "");
    caption.textContent = text;
    caption.dataset.show = text ? "true" : "false";
    caption.dataset.big = settled ? "true" : "false";
  }

  function updateRanks(t: number) {
    if (!onRanks || clock - ranksAt < 0.3) return;
    ranksAt = clock;
    const order = names.map((_, i) => i);
    const score = (i: number) => (t >= plan.finish[i] ? 1e6 - plan.finish[i] : at[i]);
    order.sort((a, b) => score(b) - score(a));
    const key = order.join();
    if (key === ranksKey) return;
    ranksKey = key;
    onRanks(order);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    // 보스 화면, 숨은 탭, 나가기 확인 창에서는 시간이 흐르지 않는다.
    if (isPaused() || document.querySelector("dialog[open]")) {
      stamp = 0;
      return;
    }
    // 끊긴 프레임만큼 건너뛰지 않고 천천히 이어 간다.
    const dt = stamp ? Math.min(0.05, (now - stamp) / 1000) : 0;
    stamp = now;
    clock += dt;
    time += dt * rateAt(time, decisive);
    if (time >= lastIn + OUTRO) {
      if (!ended) {
        ended = true;
        cancelAnimationFrame(frame);
        onEnd();
      }
      return;
    }
    draw(time, dt);
    updateCaption(time);
    updateRanks(time);
  }

  // 크기를 바꾸면 캔버스가 지워진다. 검은 화면이 한 번 비치지 않게 바로 다시 그린다.
  const relayout = () => {
    layout();
    draw(time, 0);
  };
  relayout();
  const resize = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    if (Math.abs(box.width - width) > 1 || Math.abs(box.height - height) > 1) relayout();
  });
  resize.observe(canvas);
  frame = requestAnimationFrame(tick);
  // 제목 글꼴의 한글 조각이 늦게 오면 글자를 다시 굽는다.
  const letters = names.join("") + "엘리베이터퇴근꼴찌등회의실탕비실창고안내버스편의점붕어빵카페꽃집게시판오늘할일종이아껴요!0123456789:";
  let stopped = false;
  document.fonts.load(`20px ${font}`, letters).then(
    (faces) => {
      if (!stopped && faces.length > 0) relayout();
    },
    () => {},
  );

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
  };
}
