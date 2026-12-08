/** 룰렛 원판의 각도 계산. 각도는 12시에서 시계 방향(도). */

/**
 * index번 칸의 가운데가 12시의 바늘에 오는 회전값.
 * 항상 current 이상이며, turns만큼 더 돈다.
 */
export function rotationFor(current: number, index: number, count: number, turns = 0): number {
  const center = ((index + 0.5) * 360) / count;
  const rest = (((-center - current) % 360) + 360) % 360;
  return current + turns * 360 + rest;
}

/** 회전값일 때 바늘이 가리키는 칸 */
export function indexAt(rotation: number, count: number): number {
  const angle = (((-rotation % 360) + 360) % 360) / 360;
  return Math.floor(angle * count) % count;
}

/**
 * 칸 가운데 각도(angle)가 회전 후 원판 왼쪽 절반에 오면 true.
 * 그 칸의 글자는 뒤집어 그려야 위아래가 바로 보인다.
 */
export function labelFlipped(angle: number, rotation: number): boolean {
  const onScreen = (((angle + rotation) % 360) + 360) % 360;
  return onScreen > 180;
}
