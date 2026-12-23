/** 달리는 사람. 공용 Person과 같은 56×56 비례와 색을 쓰고, 달리는 몸짓과 소지품을 더했다. */

export const INK = "#1e2550";
const SKIN = "#ffd9b8";

type Gear = "tie" | "headphones" | "cap" | "glasses" | "backpack" | "scarf" | "beanie" | "bag" | "band";

export interface Look {
  /** 옷과 이름표 색 */
  suit: string;
  /** 이름표 글자색 */
  text: string;
  accent: string;
  hair: string;
  gear: Gear;
}

const GEARS: readonly Gear[] = ["tie", "headphones", "cap", "glasses", "backpack", "scarf", "beanie", "bag", "band"];
const HAIRS = ["#3a2a22", "#2b2320", "#5a3825", "#7a4a2a", "#c98f4e", "#8a8f9f"] as const;

/** 처음 열두 명은 옷 색만으로도 서로 다르다. */
const FIRST_LOOKS: readonly Look[] = [
  { suit: "#3b7cff", text: "#ffffff", accent: "#ffd23f", hair: "#3a2a22", gear: "tie" },
  { suit: "#ffd23f", text: INK, accent: "#e23c4d", hair: "#2b2320", gear: "headphones" },
  { suit: "#e23c4d", text: "#ffffff", accent: "#ffffff", hair: "#5a3825", gear: "cap" },
  { suit: "#1f8f58", text: "#ffffff", accent: "#ffd23f", hair: "#2b2320", gear: "backpack" },
  { suit: "#ff9fd0", text: INK, accent: "#8a4bd6", hair: "#7a4a2a", gear: "glasses" },
  { suit: "#8a4bd6", text: "#ffffff", accent: "#7fe0ae", hair: "#3a2a22", gear: "scarf" },
  { suit: "#ff8a3d", text: INK, accent: "#1e2550", hair: "#4a2f20", gear: "beanie" },
  { suit: "#6fd6f5", text: INK, accent: "#ff4d5e", hair: "#2b2320", gear: "bag" },
  { suit: "#f7f8ff", text: INK, accent: "#3b7cff", hair: "#8a8f9f", gear: "band" },
  { suit: "#363c5e", text: "#ffffff", accent: "#ff8a3d", hair: "#5a3825", gear: "scarf" },
  { suit: "#b9e34b", text: INK, accent: "#8a4bd6", hair: "#3a2a22", gear: "cap" },
  { suit: "#8a5a44", text: "#ffffff", accent: "#6fd6f5", hair: "#c98f4e", gear: "headphones" },
];

/**
 * 서른 명. 열세 번째부터는 옷 색이 한 바퀴 돌아 다시 나오므로 소지품과 머리색을 바꿔 구분한다.
 * 같은 옷 색끼리는 소지품이 셋씩 건너뛰어 겹치지 않는다. 그래도 누구인지는 이름표가 알려 준다.
 */
export const LOOKS: readonly Look[] = Array.from({ length: 30 }, (_, i) => {
  const base = FIRST_LOOKS[i % FIRST_LOOKS.length];
  const round = Math.floor(i / FIRST_LOOKS.length);
  if (round === 0) return base;
  return {
    ...base,
    gear: GEARS[(GEARS.indexOf(base.gear) + round * 3) % GEARS.length],
    hair: HAIRS[(HAIRS.indexOf(base.hair as (typeof HAIRS)[number]) + round * 2 + 1) % HAIRS.length],
  };
});

export const BOSS_LOOK: Look = { suit: "#4a4f63", text: "#ffffff", accent: "#ff4d5e", hair: "#a9adb8", gear: "tie" };

export type Mood = "run" | "gasp" | "happy";

const path = (d: string) => new Path2D(d);

/** 머리와 몸. 팔다리는 매 프레임 따로 그린다. */
function drawBody(ctx: CanvasRenderingContext2D, look: Look, mood: Mood) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  const shape = (d: string, fill: string | null, width = 1.8) => {
    const p = path(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(p);
    }
    if (width) {
      ctx.lineWidth = width;
      ctx.stroke(p);
    }
  };

  if (look.gear === "backpack") shape("M19 30q-9-1-10 6v7q0 3 3 3h7z", look.accent);
  shape("M18 45V37q0-9 10-9t10 9v8q-10 3-20 0z", look.suit);
  shape("M32 29.5l5 6-.2 8.5-2.8.8z", "#ffffff", 0);
  if (look.gear === "scarf") {
    shape("M19 30q9 5 18 0v4.5q-9 4-18 0z", look.accent, 1.4);
    shape("M20 32l-11 3 1.5 4.5L21 36z", look.accent, 1.4);
  } else {
    shape("M35.2 32.5l1.8 4-.3 7.5-2 .6-.7-8z", look.accent, 0.8);
  }

  ctx.beginPath();
  ctx.arc(28, 18, 13, 0, Math.PI * 2);
  ctx.fillStyle = SKIN;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();
  shape("M39 13.5Q35.5 5 28 5 15 5 15 18q0 6 4.5 10 3.5-3 4.5-9 8-.5 15-5.5z", look.hair, 0);
  ctx.fillStyle = "#f0b98f";
  ctx.beginPath();
  ctx.ellipse(22, 20.8, 2, 2.7, 0, 0, Math.PI * 2);
  ctx.fill();
  shape("M40.5 20.5q2.5 1.2.1 2.6", SKIN, 1.3);

  if (look.gear === "cap") {
    shape("M15 15Q15 3.5 28 3.5T40 13q-12-3-25 2z", look.accent, 1.6);
    shape("M37 12q8 0 10 3-6 1.5-11-.5z", look.accent, 1.6);
  } else if (look.gear === "beanie") {
    shape("M14.5 15Q15 2 28 2t12.5 12q-13-4-26 1z", look.accent, 1.6);
    ctx.beginPath();
    ctx.arc(28, 1.5, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();
  } else if (look.gear === "headphones") {
    shape("M22 20Q14 3 30 4.5", null, 3.6);
    ctx.fillStyle = look.accent;
    ctx.beginPath();
    ctx.ellipse(22, 20, 4, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (look.gear === "band") {
    shape("M15 13.5q12-3 25 0v3.8q-13-3-25 0z", look.accent, 1.3);
  }

  ctx.fillStyle = INK;
  if (mood === "happy") {
    shape("M32.5 20q2.4-3.4 5 0", null, 1.7);
    shape("M32 24.5q3.5 4.5 6.5-.6z", "#c62839", 1.2);
  } else if (mood === "gasp") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(35, 18.5, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(35.8, 18.6, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c62839";
    ctx.beginPath();
    ctx.ellipse(35.5, 26, 2.3, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    shape("M16 7q-3.6 5 0 5.4 3.6-.4 0-5.4z", "#8fdcff", 1);
  } else {
    ctx.beginPath();
    ctx.arc(35.2, 19.3, 2.1, 0, Math.PI * 2);
    ctx.fill();
    shape("M34 25.2q2.2.9 3.8-.3", null, 1.5);
  }
  if (look.gear === "glasses") {
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(35, 19.3, 4.5, 0, Math.PI * 2);
    ctx.moveTo(30.5, 19);
    ctx.lineTo(22, 18.5);
    ctx.stroke();
  }
}

const BOX = { x: 4, y: -4, w: 48, h: 54 };

export type RunnerSprite = Record<Mood, HTMLCanvasElement>;

/** unit은 56칸짜리 그림의 한 칸이 기기 픽셀로 얼마인가 */
export function makeRunnerSprite(look: Look, unit: number): RunnerSprite {
  const make = (mood: Mood) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(BOX.w * unit);
    canvas.height = Math.ceil(BOX.h * unit);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(unit, unit);
      ctx.translate(-BOX.x, -BOX.y);
      drawBody(ctx, look, mood);
    }
    return canvas;
  };
  return { run: make("run"), gasp: make("gasp"), happy: make("happy") };
}

export interface RunnerState {
  /** 발 가운데 */
  x: number;
  y: number;
  /** 56칸짜리 그림의 한 칸 크기 */
  k: number;
  phase: number;
  /** 다리를 젓는 폭. 0이면 서 있다. */
  swing: number;
  /** 앞으로 기운 각도 */
  tilt: number;
  /** 바닥에서 뜬 높이(칸) */
  hop: number;
  facing: 1 | -1;
  mood: Mood;
  pose: "run" | "cheer" | "sit";
}

function limb(ctx: CanvasRenderingContext2D, x0: number, y0: number, xc: number, yc: number, x1: number, y1: number) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(xc, yc, x1, y1);
  ctx.stroke();
}

function arm(ctx: CanvasRenderingContext2D, color: string, x0: number, y0: number, xc: number, yc: number, x1: number, y1: number) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7.4;
  limb(ctx, x0, y0, xc, yc, x1, y1);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.6;
  limb(ctx, x0, y0, xc, yc, x1, y1);
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(x1, y1, 2.7, 0, Math.PI * 2);
  ctx.fill();
}

export function drawRunner(ctx: CanvasRenderingContext2D, look: Look, sprite: RunnerSprite, state: RunnerState) {
  const { k, swing, phase, pose } = state;
  ctx.save();
  ctx.translate(state.x, state.y);
  ctx.scale(k * state.facing, k);
  ctx.fillStyle = "rgba(0,0,0,.2)";
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 15 - state.hop * 0.4, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (pose === "sit") {
    // 바퀴 의자
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, -12);
    ctx.lineTo(-2, -4);
    ctx.moveTo(-11, -2.5);
    ctx.lineTo(-2, -5);
    ctx.lineTo(7, -2.5);
    ctx.stroke();
    ctx.fillStyle = INK;
    for (const wheel of [-11, 7]) {
      ctx.beginPath();
      ctx.arc(wheel, -2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ff7a59";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-14, -15, 22, 5, 2);
    ctx.roundRect(-17, -33, 5, 21, 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.translate(0, -state.hop - (pose === "sit" ? 6 : 0));
  ctx.rotate(state.tilt);
  ctx.translate(-28, -51 - Math.abs(Math.cos(phase)) * 2.4 * swing);
  const a = Math.sin(phase) * swing;
  const c = Math.cos(phase) * swing;

  // 뒤쪽 팔과 가방
  if (pose === "cheer") arm(ctx, look.suit, 24, 33, 13, 26, 12, 13);
  else {
    const hx = 27 + a * 11;
    const hy = 42 - Math.abs(a) * 4;
    arm(ctx, look.suit, 27, 34, 27 + a * 3, 41, hx, hy);
    if (look.gear === "bag") {
      ctx.fillStyle = "#8a4bd6";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(hx - 6, hy + 1, 13, 9, 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 다리
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.4;
  if (pose === "sit") {
    limb(ctx, 28, 43, 38, 41, 44, 45);
    limb(ctx, 28, 44, 36, 45, 40, 49);
  } else {
    const lift = (value: number) => Math.max(0, value) * 7;
    limb(ctx, 25.5, 42, 27 - a * 3 + 3 * swing, 46, 25.5 - a * 12, 49 - lift(-c));
    limb(ctx, 30.5, 42, 31 + a * 6 + 3 * swing, 46, 30.5 + a * 12, 49 - lift(c));
  }

  ctx.drawImage(sprite[state.mood], BOX.x, BOX.y, BOX.w, BOX.h);

  // 앞쪽 팔
  if (pose === "cheer") arm(ctx, look.suit, 31, 34, 42, 28, 44, 14);
  else if (pose === "sit") arm(ctx, look.suit, 26, 34, 32, 40, 39, 38);
  else arm(ctx, look.suit, 25, 34, 24 - a * 4, 42, 25 - a * 12 + swing * 2, 42 - Math.abs(a) * 5);
  ctx.restore();
}
