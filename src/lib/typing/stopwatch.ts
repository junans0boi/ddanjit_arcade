/** 멈출 수 있는 초시계. 시각은 performance.now() 같은 밀리초 */
export interface Watch {
  /** 멈추기 전까지 쌓인 시간 */
  banked: number;
  /** 지금 구간이 시작된 시각. 멈춰 있으면 null */
  since: number | null;
}

export const startWatch = (now: number): Watch => ({ banked: 0, since: now });

export const elapsed = ({ banked, since }: Watch, now: number): number => banked + (since === null ? 0 : now - since);

export const pause = (watch: Watch, now: number): Watch =>
  watch.since === null ? watch : { banked: elapsed(watch, now), since: null };

export const resume = (watch: Watch, now: number): Watch => (watch.since === null ? { ...watch, since: now } : watch);
