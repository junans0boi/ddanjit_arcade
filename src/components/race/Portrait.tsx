"use client";

import { useEffect, useRef } from "react";
import { drawRunner, LOOKS, makeRunnerSprite, type Mood } from "./paint/runner";

/** 레이스에서 달리는 모습 그대로 서 있는 그림. 이름은 옆에 글로 적는다. */
export function Portrait({
  index,
  size,
  mood = "run",
  cheer = false,
}: {
  index: number;
  size: number;
  mood?: Mood;
  cheer?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.round(size * dpr);
    const k = canvas.width / 72;
    drawRunner(ctx, LOOKS[index], makeRunnerSprite(LOOKS[index], k), {
      x: canvas.width / 2,
      y: canvas.height * 0.9,
      k,
      phase: 1.2,
      swing: cheer ? 0.2 : 0.55,
      tilt: 0,
      hop: 0,
      facing: 1,
      mood,
      pose: cheer ? "cheer" : "run",
    });
  }, [index, size, mood, cheer]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none shrink-0 rounded-full bg-floor" style={{ width: size, height: size }} />;
}
