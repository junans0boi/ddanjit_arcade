/** 사건을 알리는 말풍선 그림. 24칸 원 안에 그린다. */
import type { EventIcon } from "@/content/race/events";
import { INK } from "./runner";

const ART: Record<EventIcon, [d: string, fill: string | null][]> = {
  mail: [["M5 8h14v9H5z", "#ffffff"], ["M5 8l7 5.5L19 8", null]],
  umbrella: [["M4 12.5Q5 5 12 5t8 7.5q-2-1.6-4 0-2-1.6-4 0-2-1.6-4 0-2-1.6-4 0z", "#ff4d5e"], ["M12 12v6q0 2 2.4 1.6", null]],
  phone: [["M8.5 4.5h7v15h-7z", "#6fd6f5"], ["M11 17h2", null]],
  shoe: [["M4.5 9l4-.8 3 3.8 6 1.4q2.5 1 2 3.6H4.5z", "#c78d69"], ["M9 10.6l2-1.4M11 12.6l1.8-1.6", null]],
  paper: [["M6 5h9v12H6z", "#ffffff"], ["M10 9h9v10h-9z", "#dfe6ff"], ["M12 12.5h5M12 15.5h4", null]],
  coffee: [["M7 8h10l-1.3 11H8.3z", "#c78d69"], ["M6 5.5h12V8H6z", "#ffffff"]],
  pigeon: [["M5 15q0-5 5-5 2 0 3-2.5T17 6l2.6 2-2.1.8Q18 17 11 17l-7 1.5z", "#a9b1cc"], ["M10 17v2.5M12.5 17v2.5", null]],
  bun: [["M4.5 12q3-5.5 9-4.5 3 .5 4 3l2.8-2.5v8L17.5 13.5q-1.5 3.5-5 3.5-5.5 0-8-5z", "#e0a05a"], ["M8.5 11.2v.1M12 9.5q1.5 2.5 0 5", null]],
  card: [["M5 7h14v10.5H5z", "#ffffff"], ["M7.5 10h3.5v4H7.5z", "#6fd6f5"], ["M13.5 11h3M13.5 14h3", null]],
  chair: [["M7 4.5h3V13H7zM7 12h10v3H7z", "#ff7a59"], ["M12 15v3M8 19.5l4-1.5 4 1.5", null]],
  snack: [["M12 5q1.8 0 2.6 1.9 2-.4 3 1.3.9 1.7-.4 3.3 1.3 1.6.4 3.3-1 1.7-3 1.3Q13.8 18 12 18t-2.6-1.9q-2 .4-3-1.3-.9-1.7.4-3.3-1.3-1.6-.4-3.3 1-1.7 3-1.3Q10.2 5 12 5z", "#d88b3a"], ["M12 10v3M10.5 11.5h3", null]],
  hand: [["M8 19q-3-4-3.5-7.5l1.7-.4L8 13.5V6.5h2V11l.6-6h2l.2 6 1-5.2 1.9.4-.5 6.3 1.6-2 1.5.9Q16.5 16 15 19z", "#ffd9b8"]],
  water: [["M12 4.5q5.5 7 5.5 10a5.5 5.5 0 0 1-11 0q0-3 5.5-10z", "#6fd6f5"]],
  wind: [["M4 9.5h10q2.5 0 2.5-2.2T14.3 5M4 13h14q2.5 0 2.5 2.2t-2.3 2.3M4 16.5h7q2 0 2 1.7", null]],
  bus: [["M4.5 6h15v10.5h-15z", "#27a567"], ["M6.5 8h11v4h-11z", "#ffffff"], ["M8 17.8v.1M16 17.8v.1", null]],
  bolt: [["M13.5 4L6.5 13h4.5l-1.5 7 8-10H13z", "#ffd23f"]],
  door: [["M6 5h12v14H6z", "#c9d2ee"], ["M12 5v14M10 10.5L8.3 12 10 13.5M14 10.5l1.7 1.5-1.7 1.5", null]],
};

export function makeIcon(icon: EventIcon, size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.ceil(size);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.scale(size / 28, size / 28);
  ctx.translate(2, 2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(12, 12, 12.6, 0, Math.PI * 2);
  ctx.fillStyle = "#fffbe8";
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (const [d, fill] of ART[icon]) {
    const shape = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    ctx.stroke(shape);
  }
  return canvas;
}
