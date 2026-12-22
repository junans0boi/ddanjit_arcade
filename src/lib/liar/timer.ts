/**
 * 토론 타이머. 간격 타이머는 느려질 수 있어 시각의 차이로 계산한다.
 * since가 null이면 멈춘 상태다. 시각은 모두 밀리초.
 */
export interface Countdown {
  /** since 시점에 남아 있던 시간 */
  left: number;
  since: number | null;
}

export const remaining = ({ left, since }: Countdown, now: number): number =>
  since === null ? left : Math.max(0, left - Math.max(0, now - since));

export const stop = (clock: Countdown, now: number): Countdown => ({ left: remaining(clock, now), since: null });

export const run = (clock: Countdown, now: number): Countdown =>
  clock.since === null ? { left: clock.left, since: now } : clock;

/** 남은 시간은 올림해 0:00이 되는 순간 끝난다. */
export function formatRemaining(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
