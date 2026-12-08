/** 이긴 횟수. 이 브라우저에만 저장하고 서버로 보내지 않는다. */
export const WINS_KEY = "ddanjit:wordchain:wins";

export function parseWins(value: string | null): number {
  const wins = Number(value);
  return Number.isSafeInteger(wins) && wins > 0 ? wins : 0;
}

type Store = Pick<Storage, "getItem" | "setItem">;

/** 저장소가 막혀 있어도 게임은 계속된다. win이면 1을 더한 값을 돌려준다. */
export function recordResult(win: boolean, store: () => Store): number {
  let wins = 0;
  try {
    wins = parseWins(store().getItem(WINS_KEY));
  } catch {
    // 사생활 보호 모드 등
  }
  if (!win) return wins;
  wins += 1;
  try {
    store().setItem(WINS_KEY, String(wins));
  } catch {
    // 저장하지 못해도 이번 화면에는 보여준다.
  }
  return wins;
}
