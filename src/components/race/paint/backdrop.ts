/** 벽과 거리 풍경. 높이 110칸으로 그리고 화면 크기에 맞춰 늘린다. 출발 전에 조각 그림으로 구워 둔다. */
import type { ZoneId } from "@/content/race/events";
import type { RacePlan } from "@/lib/race/plan";
import { seededRandom } from "@/lib/race/plan";
import { INK } from "./runner";

export const WALL = 110;

type Ctx = CanvasRenderingContext2D;
type Prop = { width: number; draw: (ctx: Ctx, rng: () => number) => void };

let displayFont = "sans-serif";

function box(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string, r = 2, line = 1.6) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) {
    ctx.lineWidth = line;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
}

function sign(ctx: Ctx, text: string, x: number, y: number, size: number, color: string) {
  ctx.font = `${size}px ${displayFont}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function plant(ctx: Ctx, x: number, height: number) {
  ctx.fillStyle = "#2fa36b";
  ctx.strokeStyle = "#145c39";
  ctx.lineWidth = 1.4;
  for (const [dx, tilt] of [[-7, -0.6], [7, 0.6], [0, 0]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx, WALL - 14 - height * 0.42, height * 0.17, height * 0.42, tilt, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  box(ctx, x - 8, WALL - 16, 16, 15, "#ff8563", 2);
}

const OFFICE: Prop[] = [
  {
    // 창문과 책상
    width: 96,
    draw: (ctx, rng) => {
      box(ctx, 8, 18, 74, 40, "#ff9a76", 2, 2);
      ctx.fillStyle = "#ffd9a0";
      ctx.beginPath();
      ctx.arc(24 + rng() * 40, 46, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7a5fc0";
      for (let i = 0; i < 6; i++) ctx.fillRect(10 + i * 12, 57 - 6 - rng() * 12, 9, 18 - 5);
      box(ctx, 8, 57, 74, 4, "#ffffff", 1);
      ctx.beginPath();
      ctx.moveTo(45, 18);
      ctx.lineTo(45, 57);
      ctx.stroke();
      box(ctx, 14, 82, 62, 6, "#c78d69");
      box(ctx, 18, 88, 5, 21, "#8a5a44", 1);
      box(ctx, 67, 88, 5, 21, "#8a5a44", 1);
      box(ctx, 30, 62, 26, 17, INK, 2, 0);
      ctx.fillStyle = "#cfeaff";
      ctx.fillRect(32, 64, 22, 12);
      box(ctx, 60, 74, 7, 8, ["#ff7a59", "#ffd23f", "#7fe0ae"][Math.floor(rng() * 3)], 1.5, 1.2);
    },
  },
  {
    // 책꽂이
    width: 60,
    draw: (ctx, rng) => {
      box(ctx, 6, 36, 46, 73, "#8d99cf", 2, 2);
      for (let row = 0; row < 3; row++) {
        box(ctx, 10, 41 + row * 22, 38, 17, "#5f6ba8", 1, 0);
        for (let i = 0; i < 6; i++) {
          const h = 10 + rng() * 6;
          ctx.fillStyle = ["#ff8a3d", "#ffd23f", "#ffffff", "#7fe0ae", "#ff9fd0"][Math.floor(rng() * 5)];
          ctx.fillRect(12 + i * 6, 58 + row * 22 - h, 4.6, h);
        }
      }
    },
  },
  {
    // 복사기와 화분
    width: 72,
    draw: (ctx) => {
      box(ctx, 6, 68, 36, 41, "#eef1fb", 3, 2);
      box(ctx, 4, 60, 40, 9, "#aab4db", 2);
      box(ctx, 11, 78, 26, 5, INK, 1, 0);
      box(ctx, 13, 80, 22, 9, "#ffffff", 1, 1);
      plant(ctx, 58, 52);
      box(ctx, 14, 22, 26, 20, "#ffffff", 1);
      sign(ctx, "종이 아껴요", 27, 32, 4.6, INK);
    },
  },
];

const HALL: Prop[] = [
  {
    width: 74,
    draw: (ctx, rng) => {
      const [name, color] = ([["회의실", "#8a5a44"], ["탕비실", "#1f8f58"], ["창고", "#5f6ba8"]] as const)[Math.floor(rng() * 3)];
      box(ctx, 12, 32, 44, 77, color, 2, 2.2);
      box(ctx, 20, 40, 28, 26, "#ffe9a8", 2);
      box(ctx, 47, 72, 4, 8, "#ffd23f", 2, 1);
      box(ctx, 14, 16, 40, 13, "#ffffff", 2);
      sign(ctx, name, 34, 23, 9, INK);
    },
  },
  {
    width: 52,
    draw: (ctx) => {
      // 정수기
      box(ctx, 12, 58, 24, 51, "#ffffff", 3, 2);
      box(ctx, 14, 36, 20, 24, "#9fdcff", 6, 2);
      box(ctx, 17, 68, 14, 13, "#cdd5f2", 2, 1.2);
      ctx.fillStyle = "#ff4d5e";
      ctx.fillRect(19, 70, 3, 4);
      ctx.fillStyle = "#3b7cff";
      ctx.fillRect(26, 70, 3, 4);
    },
  },
  {
    width: 64,
    draw: (ctx, rng) => {
      box(ctx, 8, 28, 44, 34, "#fffbe8", 2, 2);
      sign(ctx, rng() < 0.5 ? "오늘 할 일" : "게시판", 30, 37, 8, "#c62839");
      ctx.fillStyle = "#aab0cf";
      for (let i = 0; i < 3; i++) ctx.fillRect(14, 45 + i * 5, 32 - rng() * 12, 2);
      plant(ctx, 30, 34);
    },
  },
];

const LOBBY: Prop[] = [
  {
    width: 110,
    draw: (ctx) => {
      // 통유리
      box(ctx, 6, 12, 92, 97, "#ffb489", 1, 2.2);
      ctx.fillStyle = "#6a59b5";
      for (const [x, h] of [[10, 40], [24, 58], [42, 34], [58, 52], [78, 44]]) ctx.fillRect(x, 108 - h, 13, h);
      ctx.beginPath();
      ctx.moveTo(37, 12);
      ctx.lineTo(37, 109);
      ctx.moveTo(68, 12);
      ctx.lineTo(68, 109);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.beginPath();
      ctx.moveTo(14, 109);
      ctx.lineTo(46, 12);
      ctx.lineTo(56, 12);
      ctx.lineTo(24, 109);
      ctx.fill();
    },
  },
  {
    width: 92,
    draw: (ctx) => {
      box(ctx, 10, 72, 70, 37, "#c78d69", 3, 2);
      box(ctx, 6, 66, 78, 8, "#ffffff", 2, 2);
      sign(ctx, "안내", 45, 91, 13, "#ffffff");
      box(ctx, 26, 26, 38, 24, INK, 3, 0);
      sign(ctx, "18:00", 45, 39, 12, "#ffd23f");
    },
  },
  {
    width: 46,
    draw: (ctx) => {
      box(ctx, 12, 0, 20, 110, "#ffffff", 0, 2);
      plant(ctx, 22, 40);
    },
  },
];

const shop = (name: string, color: string, lit: string): Prop => ({
  width: 92,
  draw: (ctx) => {
    box(ctx, 4, 34, 82, 75, "#f7e6cf", 2, 2);
    box(ctx, 10, 62, 40, 36, lit, 2);
    box(ctx, 56, 62, 23, 47, lit, 2);
    box(ctx, 0, 38, 90, 19, color, 3, 2);
    sign(ctx, name, 45, 48, 13, "#ffffff");
    ctx.beginPath();
    ctx.moveTo(30, 62);
    ctx.lineTo(30, 98);
    ctx.stroke();
  },
});

const STREET: Prop[] = [
  shop("편의점", "#1f8f58", "#fff3b8"),
  shop("붕어빵", "#d9662b", "#ffd98f"),
  shop("카페", "#6b4bb8", "#ffe9c9"),
  shop("꽃집", "#d64c84", "#ffeaf3"),
  {
    width: 58,
    draw: (ctx) => {
      box(ctx, 26, 66, 7, 43, "#8a5a44", 1);
      ctx.fillStyle = "#2f8f63";
      ctx.beginPath();
      ctx.arc(20, 58, 15, 0, 7);
      ctx.arc(40, 58, 15, 0, 7);
      ctx.arc(30, 42, 17, 0, 7);
      ctx.fill();
    },
  },
  {
    width: 74,
    draw: (ctx) => {
      // 정류장
      box(ctx, 8, 46, 58, 7, "#3b7cff", 2, 2);
      box(ctx, 11, 53, 4, 56, "#aab4db", 1);
      box(ctx, 58, 53, 4, 56, "#aab4db", 1);
      box(ctx, 19, 58, 34, 27, "rgba(207,234,255,.75)", 1);
      box(ctx, 18, 92, 36, 5, "#c78d69", 1);
      box(ctx, 28, 28, 18, 18, "#ffffff", 9, 2);
      sign(ctx, "버스", 37, 37.5, 7.5, "#3b7cff");
    },
  },
];

const PROPS: Record<ZoneId, Prop[]> = { office: OFFICE, hall: HALL, lobby: LOBBY, street: STREET };
const WALLS: Record<Exclude<ZoneId, "street">, [string, string]> = {
  office: ["#cdd8f8", "#b4c2ee"],
  hall: ["#a9b6e4", "#8f9ed6"],
  lobby: ["#dfe5fa", "#c3cdf0"],
};
const SKIES: Record<RacePlan["sky"], string[]> = {
  sunset: ["#4a4fa8", "#a368bd", "#ff9a76"],
  night: ["#141c4f", "#2a3b8c", "#5a55a8"],
  rain: ["#38426f", "#566191", "#7f89b5"],
};

function drawZone(
  ctx: Ctx,
  id: ZoneId,
  from: number,
  to: number,
  /** 이 뒤에는 물건을 두지 않는다. 안내판이나 문이 올 자리 */
  propsTo: number,
  sky: RacePlan["sky"],
  rng: () => number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(from, 0, to - from, WALL);
  ctx.clip();
  if (id === "street") {
    const gradient = ctx.createLinearGradient(0, 0, 0, WALL);
    SKIES[sky].forEach((color, i) => gradient.addColorStop(i / 2, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(from, 0, to - from, WALL);
    for (let x = from; x < to; x += 34) {
      const h = 58 + rng() * 40;
      ctx.fillStyle = sky === "sunset" ? "#5b4d9c" : "#222c66";
      ctx.fillRect(x, WALL - h, 31, h);
      ctx.fillStyle = "#ffd98f";
      for (let wx = 4; wx < 26; wx += 8) for (let wy = 6; wy < 40; wy += 9) if (rng() < 0.45) ctx.fillRect(x + wx, WALL - h + wy, 4, 5);
    }
  } else {
    const [wall, trim] = WALLS[id];
    ctx.fillStyle = wall;
    ctx.fillRect(from, 0, to - from, WALL);
    ctx.fillStyle = trim;
    ctx.fillRect(from, 0, to - from, 8);
    ctx.fillRect(from, WALL - 9, to - from, 9);
  }
  const props = PROPS[id];
  let last = -1;
  for (let x = from + 10; x < to - 20; ) {
    let i = Math.floor(rng() * props.length);
    if (i === last) i = (i + 1) % props.length;
    last = i;
    if (x + props[i].width > propsTo) break;
    ctx.save();
    ctx.translate(x, 0);
    props[i].draw(ctx, rng);
    ctx.restore();
    x += props[i].width + 4 + rng() * 14;
  }
  ctx.restore();
}

export interface Backdrop {
  /** 화면 왼쪽 끝이 left(px)일 때의 풍경을 그린다. */
  draw: (ctx: Ctx, left: number, width: number) => void;
}

const CHUNK = 480;

/** 길이 단위 1이 화면에서 scale(px)일 때의 풍경 전체를 굽는다. */
export function bakeBackdrop(plan: RacePlan, scale: number, wallHeight: number, dpr: number, font: string): Backdrop {
  displayFont = font;
  const q = wallHeight / WALL;
  const startPx = -120 * scale;
  const endPx = (plan.length + 420) * scale;
  const chunks: HTMLCanvasElement[] = [];
  const toUnit = (x: number) => (x * scale) / q;

  for (let px = startPx; px < endPx; px += CHUNK) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(CHUNK * dpr);
    canvas.height = Math.ceil(wallHeight * dpr);
    chunks.push(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    ctx.scale(dpr * q, dpr * q);
    ctx.translate(-px / q, 0);
    plan.zones.forEach((zone, i) => {
      const from = i === 0 ? startPx / q : toUnit(zone.from);
      const to = i === plan.zones.length - 1 ? endPx / q : toUnit(zone.to);
      if (to < px / q || from > (px + CHUNK) / q) return;
      // 조각마다 같은 풍경이 이어지도록 구역마다 같은 씨앗을 쓴다.
      drawZone(ctx, zone.id, from, to, zone.id === "hall" ? toUnit(plan.lift.x) - 48 : to, plan.sky, seededRandom(Math.round(plan.length * 7) + i));
      if (i > 0) box(ctx, from - 5, 0, 10, WALL, "#55608f", 0, 1.6);
    });
    const lift = toUnit(plan.lift.x);
    box(ctx, lift - 46, 20, 62, 17, INK, 3, 0);
    sign(ctx, "엘리베이터", lift - 15, 29, 11, "#ffd23f");
    // 결승선 위의 문
    const goal = toUnit(plan.length);
    box(ctx, goal - 40, 30, 9, 80, "#156b41", 1, 2);
    box(ctx, goal + 31, 30, 9, 80, "#156b41", 1, 2);
    box(ctx, goal - 48, 12, 96, 34, "#27a567", 5, 2.4);
    sign(ctx, "퇴근", goal, 30, 25, "#ffffff");
  }

  return {
    draw: (ctx, left, width) => {
      const first = Math.max(0, Math.floor((left - startPx) / CHUNK));
      for (let i = first; i < chunks.length; i++) {
        const x = startPx + i * CHUNK - left;
        if (x > width) break;
        ctx.drawImage(chunks[i], x, 0, CHUNK + 0.5, wallHeight);
      }
    },
  };
}
