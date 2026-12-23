/** 도전 링크의 미리보기 글. 주소에 실린 값만 보고 만든다. 값이 이상하면 null을 돌려 기본 글을 쓴다. */
export interface Preview {
  title: string;
  description: string;
}

type Params = Record<string, string | string[] | undefined>;

function count(params: Params, name: string, min: number, max: number): number | null {
  const raw = params[name];
  if (typeof raw !== "string" || !/^\d{1,5}$/.test(raw)) return null;
  const value = Number(raw);
  return value >= min && value <= max ? value : null;
}

/** "/kaltoe?d=12&s=14&c=2" */
export function kaltoePreview(params: Params): Preview | null {
  const no = count(params, "d", 1, 99999);
  const steps = count(params, "s", 1, 999);
  const caught = count(params, "c", 0, 999);
  if (no === null || steps === null || caught === null) return null;
  return {
    title: `칼퇴 ${no}호, ${steps}걸음에 도전`,
    description:
      caught === 0
        ? `한 번도 안 들키고 ${steps}걸음에 나갔대요. 같은 판에서 더 빨리 나가 보세요.`
        : `${caught}번 들키고 ${steps}걸음에 나갔대요. 같은 판에서 더 빨리 나가 보세요.`,
  };
}

/** "/typing?s=352" */
export function typingPreview(params: Params, maxCpm: number): Preview | null {
  const cpm = count(params, "s", 1, maxCpm);
  if (cpm === null) return null;
  return {
    title: `분당 ${cpm}타에 도전`,
    description: `상대는 분당 ${cpm}타예요. 직장인 문장 세 개로 겨뤄 보세요.`,
  };
}
