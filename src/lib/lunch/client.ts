/** 브라우저에서 방 API를 부르고, 토큰과 관리 키를 브라우저에 보관한다. */
import { isToken, KEY_HEADER, TOKEN_HEADER } from "./rules.ts";

export class LunchError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** 저장소를 쓸 수 없는 브라우저에서는 이 화면이 열려 있는 동안만 기억한다. */
const memory = new Map<string, string>();

function load(name: string): string | null {
  try {
    return window.localStorage.getItem(name) ?? memory.get(name) ?? null;
  } catch {
    return memory.get(name) ?? null;
  }
}

/** 브라우저에 남겼으면 true */
function save(name: string, value: string): boolean {
  memory.set(name, value);
  try {
    window.localStorage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
}

function forget(name: string): void {
  memory.delete(name);
  try {
    window.localStorage.removeItem(name);
  } catch {
    // 저장소가 막혀 있으면 지울 것도 없다.
  }
}

const keyName = (roomId: string) => `lunch:key:${roomId}`;

export const loadKey = (roomId: string): string | null => {
  const key = load(keyName(roomId));
  return isToken(key) ? key : null;
};
export const saveKey = (roomId: string, key: string) => save(keyName(roomId), key);
export const forgetKey = (roomId: string) => forget(keyName(roomId));

/** 내가 넣은 메뉴를 알아보는 값 */
export function browserToken(): string {
  const stored = load("lunch:token");
  if (isToken(stored)) return stored;
  // randomUUID는 http 주소에서 없으므로 getRandomValues를 쓴다.
  const token = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
  save("lunch:token", token);
  return token;
}

export async function callApi<T>(
  path: string,
  { method = "GET", roomId, body }: { method?: string; roomId?: string; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = { [TOKEN_HEADER]: browserToken() };
  const key = roomId ? loadKey(roomId) : null;
  if (key) headers[KEY_HEADER] = key;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`/api/lunch/rooms${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new LunchError(0, "network", "연결이 끊겼어요. 잠시 후 다시 시도해 주세요.");
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new LunchError(
      response.status,
      data?.error?.code ?? "internal",
      data?.error?.message ?? "잠시 후 다시 시도해 주세요.",
    );
  }
  return data as T;
}
