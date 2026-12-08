/** 토론 타이머 표시. 남은 시간은 올림해 0:00이 되는 순간 끝난다. */
export function formatRemaining(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
