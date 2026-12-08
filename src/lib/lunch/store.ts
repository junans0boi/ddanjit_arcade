/** 점심 룰렛 방 저장소. 권한·제한·만료를 여기서 판단한다. 서버 전용. */
import { randomInt } from "node:crypto";
import { type Db, ensureSchema, transaction } from "../server/db.ts";
import { ApiError } from "../server/http.ts";
import { newToken, sha256, tokenMatches } from "../server/identity.ts";
import { assertClean } from "../server/profanity.ts";
import { enforceIpLimit } from "../server/rate-limit.ts";
import {
  cleanLabel,
  DEFAULT_ROOM_NAME,
  isToken,
  isVisible,
  KEY_HEADER,
  MENU_ADDS_PER_IP_PER_DAY,
  MENU_MAX_LENGTH,
  menuKey,
  MENUS_PER_BROWSER,
  MENUS_PER_ROOM,
  MIN_MENUS_TO_SPIN,
  ROOM_NAME_MAX_LENGTH,
  ROOM_TTL_MS,
  ROOMS_PER_IP_PER_DAY,
  type RoomView,
  SPIN_COOLDOWN_MS,
  type SpinResult,
  textLength,
  TOKEN_HEADER,
} from "./rules.ts";

const DDL = `
  CREATE TABLE IF NOT EXISTS lunch_rooms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    admin_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    spin_seq INTEGER NOT NULL DEFAULT 0,
    spin TEXT
  );
  CREATE INDEX IF NOT EXISTS lunch_rooms_created ON lunch_rooms (created_at);
  CREATE TABLE IF NOT EXISTS lunch_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id TEXT NOT NULL REFERENCES lunch_rooms (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL,
    owner_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (room_id, name_key)
  );
`;

interface Room {
  id: string;
  name: string;
  adminHash: string;
  createdAt: number;
  spinSeq: number;
  spin: SpinResult | null;
}

/** 만든 지 48시간이 지난 방을 메뉴와 함께 지운다. */
export function purgeExpired(db: Db, now = Date.now()): void {
  ensureSchema(db, "lunch", DDL);
  db.prepare("DELETE FROM lunch_rooms WHERE created_at <= ?").run(now - ROOM_TTL_MS);
}

const notFound = () => new ApiError(404, "room_not_found", "방이 없거나 만든 지 48시간이 지나 삭제됐어요.");

/** 모든 요청은 먼저 만료된 방을 지운 뒤 처리한다. 트랜잭션 밖에서 지워야 오류가 나도 남는다. */
function withRoom<T>(db: Db, roomId: string, now: number, fn: (room: Room) => T): T {
  purgeExpired(db, now);
  return transaction(db, () => {
    const row = db.prepare("SELECT * FROM lunch_rooms WHERE id = ?").get(roomId);
    if (!row) throw notFound();
    return fn({
      id: String(row.id),
      name: String(row.name),
      adminHash: String(row.admin_hash),
      createdAt: Number(row.created_at),
      spinSeq: Number(row.spin_seq),
      spin: row.spin ? (JSON.parse(String(row.spin)) as SpinResult) : null,
    });
  });
}

const isHost = (request: Request, room: Room) => tokenMatches(request.headers.get(KEY_HEADER), room.adminHash);

function requireHost(request: Request, room: Room): void {
  if (!isHost(request, room)) throw new ApiError(403, "host_only", "방장만 할 수 있어요. 관리 링크로 들어와 주세요.");
}

/** 방마다 다른 해시라 방 사이에서 같은 브라우저인지 알 수 없다. */
function ownerHash(request: Request, roomId: string): string | null {
  const token = request.headers.get(TOKEN_HEADER);
  return isToken(token) ? sha256(`${roomId}:${token}`) : null;
}

function view(db: Db, request: Request, room: Room): RoomView {
  const owner = ownerHash(request, room.id);
  const rows = db.prepare("SELECT id, name, owner_hash FROM lunch_items WHERE room_id = ? ORDER BY id").all(room.id);
  return {
    name: room.name,
    expiresAt: room.createdAt + ROOM_TTL_MS,
    isHost: isHost(request, room),
    items: rows.map((row) => ({ id: Number(row.id), name: String(row.name), mine: row.owner_hash === owner })),
    spin: room.spin,
  };
}

function checkLabel(text: string, max: number, what: string): void {
  if (!isVisible(text)) throw new ApiError(400, "empty", `${what}을 입력해 주세요.`);
  if (textLength(text) > max) throw new ApiError(400, "too_long", `${what}은 ${max}자까지 쓸 수 있어요.`);
  assertClean(text);
}

export function createRoom(
  db: Db,
  request: Request,
  input: { name?: unknown },
  now = Date.now(),
): { roomId: string; adminKey: string } {
  const name = cleanLabel(input.name) || DEFAULT_ROOM_NAME;
  checkLabel(name, ROOM_NAME_MAX_LENGTH, "방 이름");
  purgeExpired(db, now);
  const roomId = newToken(16);
  const adminKey = newToken();
  transaction(db, () => {
    enforceIpLimit(request, "lunch:create", ROOMS_PER_IP_PER_DAY, { db, now: new Date(now) });
    db.prepare("INSERT INTO lunch_rooms (id, name, admin_hash, created_at) VALUES (?, ?, ?, ?)").run(
      roomId,
      name,
      sha256(adminKey),
      now,
    );
  });
  return { roomId, adminKey };
}

export function getRoom(db: Db, request: Request, roomId: string, now = Date.now()): RoomView {
  return withRoom(db, roomId, now, (room) => view(db, request, room));
}

export function deleteRoom(db: Db, request: Request, roomId: string, now = Date.now()): void {
  withRoom(db, roomId, now, (room) => {
    requireHost(request, room);
    db.prepare("DELETE FROM lunch_rooms WHERE id = ?").run(room.id);
  });
}

export function addMenu(
  db: Db,
  request: Request,
  roomId: string,
  input: { name?: unknown },
  now = Date.now(),
): RoomView {
  return withRoom(db, roomId, now, (room) => {
    const owner = ownerHash(request, room.id);
    if (!owner) throw new ApiError(400, "no_token", "새로고침한 뒤 다시 시도해 주세요.");
    const name = cleanLabel(input.name);
    checkLabel(name, MENU_MAX_LENGTH, "메뉴 이름");

    const count = (where: string, ...values: string[]) =>
      Number(db.prepare(`SELECT COUNT(*) AS n FROM lunch_items WHERE room_id = ? ${where}`).get(room.id, ...values)?.n);
    if (count("AND name_key = ?", menuKey(name)) > 0) {
      throw new ApiError(409, "duplicate", "이미 있는 메뉴예요.");
    }
    if (count("") >= MENUS_PER_ROOM) {
      throw new ApiError(409, "room_full", `한 방에는 메뉴를 ${MENUS_PER_ROOM}개까지 넣을 수 있어요.`);
    }
    if (count("AND owner_hash = ?", owner) >= MENUS_PER_BROWSER) {
      throw new ApiError(409, "browser_full", `한 사람이 ${MENUS_PER_BROWSER}개까지 넣을 수 있어요.`);
    }

    enforceIpLimit(request, "lunch:add", MENU_ADDS_PER_IP_PER_DAY, { db, now: new Date(now) });
    db.prepare("INSERT INTO lunch_items (room_id, name, name_key, owner_hash, created_at) VALUES (?, ?, ?, ?, ?)").run(
      room.id,
      name,
      menuKey(name),
      owner,
      now,
    );
    return view(db, request, room);
  });
}

function saveSpin(db: Db, room: Room): void {
  db.prepare("UPDATE lunch_rooms SET spin_seq = ?, spin = ? WHERE id = ?").run(
    room.spinSeq,
    room.spin && JSON.stringify(room.spin),
    room.id,
  );
}

/** 본인이 넣은 메뉴이거나 방장이면 지운다. 지난 결과에 남은 이름도 함께 없앤다. */
export function deleteMenu(db: Db, request: Request, roomId: string, itemId: number, now = Date.now()): RoomView {
  return withRoom(db, roomId, now, (room) => {
    const row = db.prepare("SELECT owner_hash FROM lunch_items WHERE room_id = ? AND id = ?").get(room.id, itemId);
    if (!row) throw new ApiError(404, "menu_not_found", "이미 지워진 메뉴예요.");
    if (row.owner_hash !== ownerHash(request, room.id) && !isHost(request, room)) {
      throw new ApiError(403, "not_owner", "내가 넣은 메뉴만 지울 수 있어요.");
    }
    db.prepare("DELETE FROM lunch_items WHERE id = ?").run(itemId);
    if (room.spin) {
      room.spin =
        room.spin.winnerId === itemId ? null : { ...room.spin, items: room.spin.items.filter((i) => i.id !== itemId) };
      saveSpin(db, room);
    }
    return view(db, request, room);
  });
}

export function clearMenus(db: Db, request: Request, roomId: string, now = Date.now()): RoomView {
  return withRoom(db, roomId, now, (room) => {
    requireHost(request, room);
    db.prepare("DELETE FROM lunch_items WHERE room_id = ?").run(room.id);
    room.spin = null;
    saveSpin(db, room);
    return view(db, request, room);
  });
}

/** 결과는 서버가 정하고 저장한다. 모두 같은 결과를 조회한다. */
export function spinRoom(
  db: Db,
  request: Request,
  roomId: string,
  now = Date.now(),
  pick: (length: number) => number = randomInt,
): RoomView {
  return withRoom(db, roomId, now, (room) => {
    requireHost(request, room);
    if (room.spin && now - room.spin.spunAt < SPIN_COOLDOWN_MS) {
      throw new ApiError(409, "spinning", "룰렛이 멈춘 뒤에 다시 돌려 주세요.");
    }
    const items = view(db, request, room).items.map(({ id, name }) => ({ id, name }));
    if (items.length < MIN_MENUS_TO_SPIN) {
      throw new ApiError(409, "too_few", `메뉴가 ${MIN_MENUS_TO_SPIN}개 이상이어야 돌릴 수 있어요.`);
    }
    room.spinSeq += 1;
    room.spin = { seq: room.spinSeq, items, winnerId: items[pick(items.length)].id, spunAt: now };
    saveSpin(db, room);
    return view(db, request, room);
  });
}
