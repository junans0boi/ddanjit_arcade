/** 라우트 핸들러를 메모리 DB로 직접 부른다. */
import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";
import { DELETE as clearItems, POST as postItem } from "../../app/api/lunch/rooms/[roomId]/items/route.ts";
import { DELETE as deleteItem } from "../../app/api/lunch/rooms/[roomId]/items/[itemId]/route.ts";
import { DELETE as removeRoom, GET as getRoomRoute } from "../../app/api/lunch/rooms/[roomId]/route.ts";
import { POST as postSpin } from "../../app/api/lunch/rooms/[roomId]/spin/route.ts";
import { POST as postRoom } from "../../app/api/lunch/rooms/route.ts";
import { type Db, openDb } from "../server/db.ts";
import { sha256 } from "../server/identity.ts";
import { KEY_HEADER, type RoomView, ROOM_TTL_MS, SPIN_COOLDOWN_MS, TOKEN_HEADER } from "./rules.ts";

const shared = globalThis as typeof globalThis & { ddanjitDb?: Db };
// KST 2026-12-20 12:00
const START = new Date("2026-12-20T03:00:00Z");

const ALICE = "alice-token-0000000000";
const BOB = "bob-token-000000000000";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
  shared.ddanjitDb = openDb(":memory:");
});

afterEach(() => {
  vi.useRealTimers();
  shared.ddanjitDb?.close();
  delete shared.ddanjitDb;
});

interface Options {
  token?: string;
  key?: string;
  body?: unknown;
  ip?: string;
}

function request({ token, key, body, ip = "10.0.0.1" }: Options = {}): Request {
  const headers: Record<string, string> = { "x-real-ip": ip };
  if (token) headers[TOKEN_HEADER] = token;
  if (key) headers[KEY_HEADER] = key;
  return new Request("http://test.local/", {
    method: "POST",
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const context = <T>(params: T) => ({ params: Promise.resolve(params) });

async function create(options: Options = {}) {
  const response = await postRoom(request({ body: {}, ...options }), undefined);
  return { status: response.status, ...((await response.json()) as { roomId: string; adminKey: string }) };
}

async function read(response: Response) {
  const body = response.status === 204 ? {} : await response.json();
  return { status: response.status, code: body.error?.code as string | undefined, room: body as RoomView };
}

const get = async (roomId: string, o?: Options) => read(await getRoomRoute(request(o), context({ roomId })));
const add = async (roomId: string, name: unknown, o: Options = { token: ALICE }) =>
  read(await postItem(request({ ...o, body: { name } }), context({ roomId })));
const del = async (roomId: string, itemId: number, o?: Options) =>
  read(await deleteItem(request(o), context({ roomId, itemId: String(itemId) })));
const clear = async (roomId: string, o?: Options) => read(await clearItems(request(o), context({ roomId })));
const spin = async (roomId: string, o?: Options) => read(await postSpin(request(o), context({ roomId })));
const drop = async (roomId: string, o?: Options) => read(await removeRoom(request(o), context({ roomId })));

const rows = (table: string) => Number(shared.ddanjitDb!.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n);

test("방 ID는 길고 무작위이며 관리 키는 해시만 저장한다", async () => {
  const first = await create();
  const second = await create();
  assert.equal(first.status, 201);
  assert.match(first.roomId, /^[A-Za-z0-9_-]{22}$/);
  assert.notEqual(first.roomId, second.roomId);
  const row = shared.ddanjitDb!.prepare("SELECT * FROM lunch_rooms WHERE id = ?").get(first.roomId)!;
  assert.equal(row.admin_hash, sha256(first.adminKey));
  assert.ok(!JSON.stringify(row).includes(first.adminKey));

  const { room } = await get(first.roomId);
  assert.equal(room.name, "오늘 점심");
  assert.equal(room.isHost, false);
  assert.equal((await get(first.roomId, { key: first.adminKey })).room.isHost, true);
  assert.equal((await get(first.roomId, { key: second.adminKey })).room.isHost, false);
});

test("방 생성은 IP당 하루 5개, KST 자정에 초기화", async () => {
  for (let i = 0; i < 5; i += 1) assert.equal((await create()).status, 201);
  assert.equal((await create()).status, 429);
  assert.equal((await create({ ip: "10.0.0.2" })).status, 201);
  vi.setSystemTime(new Date("2026-12-20T15:00:00Z"));
  assert.equal((await create()).status, 201);
});

test("방 이름 검사에 걸리면 몫을 쓰지 않는다", async () => {
  assert.equal((await create({ body: { name: "씨발 점심" } })).status, 400);
  assert.equal((await create({ body: { name: "가".repeat(21) } })).status, 400);
  for (let i = 0; i < 5; i += 1) assert.equal((await create({ body: { name: "가".repeat(20) } })).status, 201);
});

test("메뉴 입력: 20자, 욕설, 빈 값, 중복, 토큰 없음", async () => {
  const { roomId } = await create();
  assert.equal((await add(roomId, "가".repeat(20))).status, 201);
  assert.equal((await add(roomId, "가".repeat(21))).code, "too_long");
  assert.equal((await add(roomId, "씨 발")).code, "profanity");
  assert.equal((await add(roomId, " ​\n ")).code, "empty");
  assert.equal((await add(roomId, 3)).code, "empty");
  assert.equal((await add(roomId, "김치 찌개")).status, 201);
  assert.equal((await add(roomId, "김치찌개")).code, "duplicate");
  assert.equal((await add(roomId, "국밥", {})).code, "no_token");
  assert.equal(rows("lunch_items"), 2);
});

test("브라우저당 5개, 방당 50개", async () => {
  const { roomId } = await create();
  for (let i = 0; i < 5; i += 1) assert.equal((await add(roomId, `메뉴 ${i}`)).status, 201);
  assert.equal((await add(roomId, "여섯째")).code, "browser_full");
  for (let i = 5; i < 50; i += 1) {
    const token = `browser-${String(Math.floor(i / 5)).padStart(16, "0")}`;
    assert.equal((await add(roomId, `메뉴 ${i}`, { token })).status, 201);
  }
  assert.equal((await add(roomId, "하나 더", { token: BOB })).code, "room_full");
});

test("지우기: 본인 것은 본인, 방장은 전부", async () => {
  const { roomId, adminKey } = await create();
  await add(roomId, "국밥", { token: ALICE });
  const { room } = await add(roomId, "냉면", { token: BOB });
  const [alices, bobs] = room.items;
  assert.deepEqual(room.items.map((i) => i.mine), [false, true]);
  assert.ok(!JSON.stringify(room).includes(BOB));

  assert.equal((await del(roomId, alices.id, { token: BOB })).code, "not_owner");
  assert.equal((await del(roomId, alices.id, {})).code, "not_owner");
  assert.equal((await del(roomId, alices.id, { token: ALICE })).status, 200);
  assert.equal((await del(roomId, bobs.id, { key: adminKey })).status, 200);
  assert.equal((await del(roomId, bobs.id, { key: adminKey })).code, "menu_not_found");
});

test("다른 방의 메뉴나 관리 키로는 지울 수 없다", async () => {
  const first = await create();
  const second = await create();
  const itemId = (await add(first.roomId, "국밥")).room.items[0].id;
  assert.equal((await del(second.roomId, itemId, { key: second.adminKey })).status, 404);
  assert.equal((await del(first.roomId, itemId, { key: second.adminKey })).status, 403);
  assert.equal((await spin(first.roomId, { key: second.adminKey })).status, 403);
  assert.equal(rows("lunch_items"), 1);
});

test("룰렛·모두 지우기·방 삭제는 방장만", async () => {
  const { roomId, adminKey } = await create();
  await add(roomId, "국밥");
  assert.equal((await spin(roomId, { key: adminKey })).code, "too_few");
  await add(roomId, "냉면");

  for (const options of [{}, { token: ALICE }, { key: "x".repeat(43) }]) {
    assert.equal((await spin(roomId, options)).code, "host_only");
    assert.equal((await clear(roomId, options)).code, "host_only");
    assert.equal((await drop(roomId, options)).code, "host_only");
  }

  const host = await spin(roomId, { key: adminKey });
  assert.equal(host.status, 200);
  const result = host.room.spin!;
  assert.equal(result.seq, 1);
  assert.ok(result.items.some((i) => i.id === result.winnerId));
  // 모두 같은 결과를 본다.
  assert.deepEqual((await get(roomId, { token: BOB })).room.spin, result);

  assert.equal((await spin(roomId, { key: adminKey })).code, "spinning");
  vi.setSystemTime(START.getTime() + SPIN_COOLDOWN_MS);
  assert.equal((await spin(roomId, { key: adminKey })).room.spin!.seq, 2);

  assert.deepEqual((await clear(roomId, { key: adminKey })).room.items, []);
  assert.equal((await get(roomId)).room.spin, null);
  assert.equal((await drop(roomId, { key: adminKey })).status, 204);
  assert.equal((await get(roomId)).status, 404);
});

test("지운 메뉴는 지난 결과에도 남지 않는다", async () => {
  const { roomId, adminKey } = await create();
  for (const name of ["국밥", "냉면", "비빔밥"]) await add(roomId, name);
  const { winnerId, items } = (await spin(roomId, { key: adminKey })).room.spin!;
  const loser = items.find((i) => i.id !== winnerId)!;

  const kept = (await del(roomId, loser.id, { key: adminKey })).room.spin!;
  assert.equal(kept.winnerId, winnerId);
  assert.ok(!kept.items.some((i) => i.id === loser.id));
  assert.equal((await del(roomId, winnerId, { key: adminKey })).room.spin, null);

  // 결과가 지워져도 다음 순번은 이어진다.
  await add(roomId, "우동");
  assert.equal((await spin(roomId, { key: adminKey })).room.spin!.seq, 2);
});

test("48시간이 지나면 방과 메뉴가 요청 때 삭제된다", async () => {
  const old = await create();
  await add(old.roomId, "국밥");
  vi.setSystemTime(START.getTime() + ROOM_TTL_MS - 1);
  const before = await get(old.roomId);
  assert.equal(before.status, 200);
  assert.equal(before.room.expiresAt, START.getTime() + ROOM_TTL_MS);

  vi.setSystemTime(START.getTime() + ROOM_TTL_MS);
  assert.equal((await add(old.roomId, "냉면")).status, 404);
  assert.equal((await spin(old.roomId, { key: old.adminKey })).status, 404);
  assert.equal((await get(old.roomId, { key: old.adminKey })).status, 404);
  assert.equal(rows("lunch_rooms"), 0);
  assert.equal(rows("lunch_items"), 0);
});

test("다른 방 요청으로도 만료된 방이 삭제된다", async () => {
  await create();
  vi.setSystemTime(START.getTime() + ROOM_TTL_MS);
  await create();
  assert.equal(rows("lunch_rooms"), 1);
});

test("본문이 크거나 형식이 틀리면 거절", async () => {
  const { roomId } = await create();
  assert.equal((await add(roomId, "가".repeat(600))).status, 413);
  assert.equal((await postRoom(request({ body: [1] }), undefined)).status, 400);
});
