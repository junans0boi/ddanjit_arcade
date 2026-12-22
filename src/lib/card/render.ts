/** 브라우저에서 카드를 그린다. 서버로 아무것도 보내지 않는다. */
import { SITE_HOST, SITE_NAME } from "../site.ts";
import { CARD_COLORS, CARD_HEIGHT, CARD_WIDTH, type CardSpec, layoutCard, type TextOp } from "./layout.ts";

const BODY_FONT = 'system-ui, -apple-system, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';

/** layout.tsx가 내려주는 Jua의 실제 이름. 쓰는 글자가 든 조각을 먼저 받아 둔다. */
async function displayFont(text: string): Promise<string> {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-jua").trim();
  if (!family) return BODY_FONT;
  // 글꼴을 못 받아도 기기 글꼴로 그린다.
  await document.fonts.load(`100px ${family}`, text).catch(() => {});
  return `${family}, ${BODY_FONT}`;
}

/** 아래쪽 건물. 창문은 늘 같은 자리가 꺼져 있다. */
function drawBuilding(context: CanvasRenderingContext2D) {
  const rect = (color: string, x: number, y: number, width: number, height: number) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  // 옆 건물
  rect("#5a4a9e", 0, 1060, 150, 290);
  rect("#4b3f92", 90, 1130, 120, 220);
  rect("#5a4a9e", 900, 1010, 180, 340);
  rect("#4b3f92", 860, 1150, 110, 200);
  // 옥상
  rect("#151c45", 330, 900, 90, 60);
  rect("#151c45", 700, 880, 8, 80);
  rect("#151c45", 676, 896, 56, 6);
  // 본관
  rect("#1e2550", 210, 950, 660, 400);
  rect("#2c3570", 196, 944, 688, 18);
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 7; column += 1) {
      const x = 246 + column * 88;
      const y = 992 + row * 92;
      const off = (row * 7 + column * 3) % 5 === 0;
      rect(off ? "#2c3570" : "#ffe9a8", x, y, 60, 64);
      if (off) continue;
      const kind = (row * 5 + column) % 3;
      if (kind === 0) rect("#b57b5a", x + 8, y + 46, 44, 18);
      if (kind === 1) rect("#f6cf74", x, y, 60, 22);
      if (kind === 2) rect("#2fa36b", x + 38, y + 40, 12, 24);
      rect("#1e2550", x + 28, y, 4, 64);
    }
  }
}

export async function renderCard(spec: CardSpec): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas is not available");

  const display = await displayFont([SITE_NAME, ...Object.values(spec)].join(""));
  const font = (size: number, isDisplay: boolean) => `${size}px ${isDisplay ? display : BODY_FONT}`;
  const ops = layoutCard(spec, (value, size, isDisplay) => {
    context.font = font(size, isDisplay);
    return context.measureText(value).width;
  });

  // 글자가 놓이는 위쪽은 어둡게 두고 노을은 건물 뒤에만 깐다.
  const sky = context.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  sky.addColorStop(0, "#24337d");
  sky.addColorStop(0.5, "#5c4bab");
  sky.addColorStop(0.72, "#a868b4");
  sky.addColorStop(1, "#ff9a76");
  context.fillStyle = sky;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  drawBuilding(context);

  context.textAlign = "center";
  context.textBaseline = "middle";
  const draw = (op: TextOp) => {
    context.font = font(op.size, op.display);
    context.fillStyle = op.color;
    context.fillText(op.text, op.x, op.y);
  };
  draw({ text: SITE_NAME, x: CARD_WIDTH / 2, y: 110, size: 52, display: true, color: CARD_COLORS.text });
  ops.forEach(draw);
  // 주소는 건물 앞 이름판에 적는다.
  context.fillStyle = CARD_COLORS.lamp;
  context.fillRect(0, CARD_HEIGHT - 84, CARD_WIDTH, 84);
  draw({ text: SITE_HOST, x: CARD_WIDTH / 2, y: CARD_HEIGHT - 41, size: 38, display: false, color: "#1E2550" });

  return canvas;
}
