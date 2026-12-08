/** 사다리·룰렛 내기의 순수 로직. 서버를 쓰지 않는다. */

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const NAME_MAX_LENGTH = 10;
export const RESULT_MAX_LENGTH = 20;
/** 적은 결과가 사람보다 적을 때 남는 자리 */
export const FILLER = "통과";

/** 0 이상 max 미만의 정수 */
export type Random = (max: number) => number;

export const randomInt: Random = (max) => {
  // 나머지 연산의 치우침이 없도록 범위를 벗어난 값은 다시 뽑는다.
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0] >= limit);
  return buffer[0] % max;
};

export function shuffle<T>(items: readonly T[], random: Random = randomInt): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** rows[줄][c]가 true면 그 줄에서 c번과 c+1번 세로줄이 이어진다. 한 줄에서 이웃한 가로줄은 없다. */
export type Rungs = boolean[][];

/** 모양을 섞으려고 먼저 놓는 무작위 줄 수 */
const RANDOM_ROWS = 4;

/**
 * i번에서 출발하면 ends[i]번에 도착하는 사다리를 만든다. ends는 0..n-1의 순열이어야 한다.
 * 무작위 가로줄만 놓으면 출발한 곳 근처에 도착하기 쉬워서, 도착지를 먼저 정한다.
 * 위쪽은 무작위로 놓고, 아래쪽은 홀짝 정렬로 정해 둔 도착지에 맞춘다.
 */
export function buildLadder(ends: readonly number[], random: Random = randomInt): Rungs {
  const n = ends.length;
  const empty = () => Array<boolean>(n - 1).fill(false);

  const rows: Rungs = Array.from({ length: RANDOM_ROWS }, () => {
    const row = empty();
    row[random(n - 1)] = true;
    for (let col = 0; col < n - 1; col += 1) {
      if (!row[col - 1] && !row[col + 1] && random(3) === 0) row[col] = true;
    }
    return row;
  });

  // order[c]: 무작위 줄을 지나 c에 온 사람이 가야 할 곳
  const order = Array<number>(n);
  ends.forEach((end, start) => {
    order[trace(rows, start)[RANDOM_ROWS]] = end;
  });
  for (let round = 0; round < n; round += 1) {
    const row = empty();
    for (let col = round % 2; col < n - 1; col += 2) {
      if (order[col] > order[col + 1]) {
        [order[col], order[col + 1]] = [order[col + 1], order[col]];
        row[col] = true;
      }
    }
    if (row.includes(true)) rows.push(row);
  }
  return rows;
}

/** start에서 출발해 줄마다 지나는 세로줄 번호. 길이는 줄 수 + 1, 마지막이 도착지 */
export function trace(rows: Rungs, start: number): number[] {
  const path = [start];
  let col = start;
  for (const row of rows) {
    if (row[col]) col += 1;
    else if (row[col - 1]) col -= 1;
    path.push(col);
  }
  return path;
}

/** 줄바꿈이나 쉼표로 나눈 목록 */
export function parseList(text: string): string[] {
  return text
    .split(/[\n,]/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export type Setup = { ok: true; names: string[]; prizes: string[] } | { ok: false; error: string };

export function parseSetup(namesText: string, resultsText: string): Setup {
  const names = parseList(namesText);
  const prizes = parseList(resultsText);
  const fail = (error: string): Setup => ({ ok: false, error });
  const longer = (max: number) => (value: string) => [...value].length > max;

  if (names.length < MIN_PLAYERS || names.length > MAX_PLAYERS) {
    return fail(`이름은 ${MIN_PLAYERS}명부터 ${MAX_PLAYERS}명까지 적어 주세요.`);
  }
  if (names.some(longer(NAME_MAX_LENGTH))) return fail(`이름은 ${NAME_MAX_LENGTH}자까지 쓸 수 있어요.`);
  if (new Set(names).size !== names.length) return fail("같은 이름이 있어요. 구별되게 적어 주세요.");
  if (prizes.length === 0) return fail("결과를 하나 이상 적어 주세요.");
  if (prizes.length > names.length) return fail("결과가 사람보다 많아요.");
  if (prizes.some(longer(RESULT_MAX_LENGTH))) return fail(`결과는 ${RESULT_MAX_LENGTH}자까지 쓸 수 있어요.`);
  return { ok: true, names, prizes };
}

/** 사람 수만큼 채운 결과를 섞는다. */
export function fillResults(prizes: readonly string[], count: number, random: Random = randomInt): string[] {
  return shuffle([...prizes, ...Array<string>(count - prizes.length).fill(FILLER)], random);
}
