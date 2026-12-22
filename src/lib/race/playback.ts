/** 경기 시간과 화면 시간 사이. 승부가 갈리는 순간만 느리게 보여 준다. */

const SLOW = 0.3;
const LEAD = 0.62;
const TAIL = 0.14;
const RAMP = 0.18;

/** 경기 시각 t에서 화면 1초에 흐르는 경기 시간 */
export function rateAt(t: number, decisive: number): number {
  const from = decisive - LEAD;
  const to = decisive + TAIL;
  const outside = Math.max(from - t, t - to, 0);
  return SLOW + (1 - SLOW) * Math.min(1, outside / RAMP);
}

/** 느린 화면에 얼마나 들어와 있는가. 0~1 */
export const slowness = (t: number, decisive: number): number => (1 - rateAt(t, decisive)) / (1 - SLOW);

/** 경기 시각 from에서 to까지 화면에서 걸리는 시간 */
export function realSeconds(from: number, to: number, decisive: number): number {
  const window = [decisive - LEAD - RAMP, decisive + TAIL + RAMP];
  const start = Math.max(from, window[0]);
  const end = Math.min(to, window[1]);
  if (end <= start) return to - from;
  const steps = 60;
  const dt = (end - start) / steps;
  let seconds = to - from - (end - start);
  for (let i = 0; i < steps; i++) seconds += dt / rateAt(start + dt * (i + 0.5), decisive);
  return seconds;
}

/** STEP 간격으로 적은 값 사이를 잇는다. */
export function sampleTrack(track: Float32Array, t: number, step: number): number {
  const at = Math.max(0, Math.min(track.length - 1, t / step));
  const i = Math.min(track.length - 2, Math.floor(at));
  return track[i] + (track[i + 1] - track[i]) * (at - i);
}
