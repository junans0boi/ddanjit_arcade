/** 1080×1920 카드의 글자 배치. 캔버스 없이 계산해 테스트할 수 있다. */

export interface CardSpec {
  /** 가장 크게 보이는 문구 */
  title: string;
  /** 제목 위 작은 문구. 예: "당신의 유형" */
  eyebrow?: string;
  emoji?: string;
  /** 점수 문구. 예: "분당 320타" */
  score?: string;
  description?: string;
  /** 한 줄 일침 */
  punchline?: string;
  /** 대표색 #RRGGBB. 비우거나 형식이 틀리면 기본 강조색 */
  color?: string;
}

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;
/** 본문은 이 사이에만 그린다. 아래는 링크 스티커 자리 */
export const CONTENT_TOP = 330;
export const CONTENT_BOTTOM = 1500;
export const MAX_TEXT_WIDTH = 900;

export const CARD_COLORS = { bg: "#0D0D0D", text: "#F5F5F5", muted: "#A3A3A3", accent: "#91A7FF" };

/** x는 가운데, y는 줄의 세로 중앙 */
export interface TextOp {
  text: string;
  x: number;
  y: number;
  size: number;
  weight: number;
  color: string;
}

export type Measure = (text: string, size: number, weight: number) => number;

const segmenter = new Intl.Segmenter("ko", { granularity: "grapheme" });
const graphemes = (text: string) => Array.from(segmenter.segment(text), (part) => part.segment);

/** 띄어쓰기에서 줄을 바꾸고(keep-all), 한 낱말이 너비를 넘을 때만 글자 단위로 자른다. */
export function wrapText(text: string, maxWidth: number, measure: (text: string) => number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const joined = line ? `${line} ${word}` : word;
      if (measure(joined) <= maxWidth) {
        line = joined;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      if (measure(word) <= maxWidth) {
        line = word;
        continue;
      }
      for (const char of graphemes(word)) {
        if (line && measure(line + char) > maxWidth) {
          lines.push(line);
          line = char;
        } else {
          line += char;
        }
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

interface Block {
  height: number;
  place: (top: number) => TextOp[];
}

const GAP = 44;
const SCALES = [1, 0.9, 0.8, 0.7, 0.6];

function build(spec: CardSpec, measure: Measure, scale: number): { blocks: Block[]; truncated: boolean } {
  const accent = /^#[0-9a-f]{6}$/i.test(spec.color ?? "") ? spec.color! : CARD_COLORS.accent;
  const blocks: Block[] = [];
  let truncated = false;

  const text = (value: string | undefined, size: number, weight: number, color: string, maxLines: number) => {
    if (!value?.trim()) return;
    const fontSize = Math.round(size * scale);
    const width = (line: string) => measure(line, fontSize, weight);
    let lines = wrapText(value, MAX_TEXT_WIDTH, width);
    if (lines.length > maxLines) {
      truncated = true;
      lines = lines.slice(0, maxLines);
      const last = graphemes(lines[maxLines - 1]);
      while (last.length > 0 && width(`${last.join("")}…`) > MAX_TEXT_WIDTH) last.pop();
      lines[maxLines - 1] = `${last.join("")}…`;
    }
    const lineHeight = Math.round(fontSize * 1.35);
    blocks.push({
      height: lines.length * lineHeight,
      place: (top) =>
        lines.map((line, i) => ({
          text: line,
          x: CARD_WIDTH / 2,
          y: top + lineHeight * (i + 0.5),
          size: fontSize,
          weight,
          color,
        })),
    });
  };

  text(spec.eyebrow, 44, 700, accent, 2);
  text(spec.emoji, 180, 400, CARD_COLORS.text, 1);
  text(spec.title, 96, 800, CARD_COLORS.text, 3);
  text(spec.score, 52, 700, accent, 2);
  text(spec.description, 42, 400, CARD_COLORS.muted, 6);
  text(spec.punchline, 54, 800, accent, 3);

  return { blocks, truncated };
}

const totalHeight = (blocks: Block[], scale: number) =>
  blocks.reduce((sum, block) => sum + block.height, 0) + GAP * scale * Math.max(0, blocks.length - 1);

/** 본문을 세로 가운데에 놓는다. 넘치면 글자를 줄이고, 그래도 넘치면 말줄임한다. */
export function layoutCard(spec: CardSpec, measure: Measure): TextOp[] {
  const available = CONTENT_BOTTOM - CONTENT_TOP;
  let scale = SCALES[0];
  let result = build(spec, measure, scale);
  for (const next of SCALES.slice(1)) {
    if (!result.truncated && totalHeight(result.blocks, scale) <= available) break;
    scale = next;
    result = build(spec, measure, scale);
  }

  let top = CONTENT_TOP + Math.max(0, (available - totalHeight(result.blocks, scale)) / 2);
  return result.blocks.flatMap((block) => {
    const ops = block.place(top);
    top += block.height + GAP * scale;
    return ops;
  });
}
