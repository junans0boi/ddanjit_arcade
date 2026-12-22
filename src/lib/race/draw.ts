/** 순위 추첨. 연출(plan.ts)은 여기서 나온 순위를 바꾸지 못한다. */

let pool = new Uint32Array(0);
let next = 0;

function randomUint32(): number {
  if (next >= pool.length) {
    pool = crypto.getRandomValues(new Uint32Array(64));
    next = 0;
  }
  return pool[next++];
}

/** 0 이상 count 미만의 정수. 모두 같은 확률이 되도록 끝에 남는 값은 버리고 다시 뽑는다. */
export function randomBelow(count: number, source: () => number = randomUint32): number {
  const limit = 2 ** 32 - (2 ** 32 % count);
  let value = source();
  while (value >= limit) value = source();
  return value % count;
}

/** 1등부터 꼴찌까지 사람 번호. 모든 순서가 같은 확률로 나온다(Fisher–Yates). */
export function drawOrder(count: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
