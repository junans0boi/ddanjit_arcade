"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Wheel } from "@/components/ladder/Wheel";
import { useRoom } from "@/components/lunch/useRoom";
import { finishGame } from "@/components/quest/questStore";
import { loadKey } from "@/lib/lunch/client";
import {
  MENU_MAX_LENGTH,
  MENUS_PER_BROWSER,
  MENUS_PER_ROOM,
  MIN_MENUS_TO_SPIN,
  SPIN_COOLDOWN_MS,
  SPIN_MS,
} from "@/lib/lunch/rules";

const until = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function LunchRoom({ roomId }: { roomId: string }) {
  const { room, gone, error, firstSeq, act } = useRoom(roomId);
  const [menu, setMenu] = useState("");
  const [busy, setBusy] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const [cooling, setCooling] = useState(false);

  const spin = room?.spin ?? null;
  const seq = spin?.seq ?? 0;
  const fresh = seq > firstSeq;
  const spinning = fresh && seq !== revealed;

  useEffect(() => {
    if (seq <= firstSeq) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = setTimeout(() => setRevealed(seq), reduced ? 0 : SPIN_MS);
    return () => clearTimeout(reveal);
  }, [seq, firstSeq]);

  if (gone) {
    return (
      <div className="card flex flex-col gap-3">
        <p role="status">{gone}</p>
        <Link href="/lunch" className="btn-secondary block text-center">
          새 방 만들기
        </Link>
      </div>
    );
  }
  if (!room) {
    return (
      <p role="status" className="text-text-muted">
        {error || "방을 불러오는 중…"}
      </p>
    );
  }

  const mine = room.items.filter((item) => item.mine).length;
  const full = room.items.length >= MENUS_PER_ROOM || mine >= MENUS_PER_BROWSER;
  const winnerIndex = spin ? spin.items.findIndex((item) => item.id === spin.winnerId) : -1;
  const labels = (spin?.items ?? room.items).map((item) => item.name);
  const winner = spin && !spinning ? spin.items[winnerIndex]?.name : undefined;
  // 관리 키가 든 링크는 방장 화면에서만, 복사 버튼으로만 내보낸다.
  const adminKey = room.isHost ? loadKey(roomId) : null;

  async function addMenu(event: React.FormEvent) {
    event.preventDefault();
    if (!menu.trim()) return;
    setBusy(true);
    if (await act("/items", "POST", { name: menu })) setMenu("");
    setBusy(false);
  }

  async function startSpin() {
    setCooling(true);
    if (await act("/spin", "POST")) {
      finishGame("lunch");
      setTimeout(() => setCooling(false), SPIN_COOLDOWN_MS);
    } else {
      setCooling(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold">{room.name}</h2>
        <p className="text-sm text-text-muted">{until.format(room.expiresAt)}에 삭제돼요.</p>
      </div>
      <CopyButton text={`/lunch/${roomId}`} label="참가 링크 복사" />

      <form onSubmit={addMenu} className="flex gap-2">
        <input
          value={menu}
          onChange={(event) => setMenu(event.target.value)}
          maxLength={MENU_MAX_LENGTH}
          placeholder="먹고 싶은 메뉴"
          aria-label="먹고 싶은 메뉴"
          className="field min-w-0 flex-1"
        />
        <button type="submit" disabled={busy || full || !menu.trim()} className="btn-secondary !w-auto shrink-0">
          넣기
        </button>
      </form>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>

      <section aria-label="메뉴 목록" className="flex flex-col gap-2">
        <p className="text-sm text-text-muted">
          메뉴 {room.items.length}/{MENUS_PER_ROOM} · 내가 넣은 것 {mine}/{MENUS_PER_BROWSER}
        </p>
        {room.items.length === 0 && <p className="card text-text-muted">아직 메뉴가 없어요. 먼저 하나 넣어 보세요.</p>}
        <ul className="flex flex-col gap-2">
          {room.items.map((item) => (
            <li key={item.id} className="card flex items-center justify-between gap-3 !py-1">
              <span className="min-w-0">
                {item.name}
                {item.mine && <span className="ml-2 text-xs text-accent">내 메뉴</span>}
              </span>
              {(item.mine || room.isHost) && (
                <button
                  type="button"
                  onClick={() => act(`/items/${item.id}`, "DELETE")}
                  aria-label={`${item.name} 지우기`}
                  className="min-h-11 shrink-0 cursor-pointer px-2 text-sm text-text-muted underline"
                >
                  지우기
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="룰렛" className="flex flex-col gap-3">
        {labels.length >= MIN_MENUS_TO_SPIN && (
          <Wheel
            labels={labels}
            winner={winnerIndex >= 0 ? winnerIndex : null}
            spinId={seq}
            animate={spinning}
            durationMs={SPIN_MS}
          />
        )}
        <p role="status" className="text-center text-xl font-extrabold empty:hidden">
          {spinning ? "룰렛이 도는 중…" : winner ? `오늘은 ${winner}!` : ""}
        </p>
        {room.isHost ? (
          <button
            type="button"
            onClick={startSpin}
            disabled={cooling || spinning || room.items.length < MIN_MENUS_TO_SPIN}
            className="btn-primary"
          >
            {room.items.length < MIN_MENUS_TO_SPIN
              ? `메뉴 ${MIN_MENUS_TO_SPIN}개부터 돌릴 수 있어요`
              : spin
                ? "다시 돌리기"
                : "룰렛 돌리기"}
          </button>
        ) : (
          !spin && <p className="text-center text-sm text-text-muted">방장이 룰렛을 돌리면 여기에서 함께 볼 수 있어요.</p>
        )}
      </section>

      {adminKey && (
        <section aria-label="방장 메뉴" className="card mt-10 flex flex-col gap-3">
          <h2 className="font-bold">방장 메뉴</h2>
          <p className="text-sm text-text-muted">
            관리 링크가 있으면 다른 기기에서도 방장이 될 수 있어요. 나만 보관하세요. 잃어버리면 다시 만들 수 없어요.
          </p>
          <CopyButton text={`/lunch/${roomId}#k=${adminKey}`} label="관리 링크 복사" />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => window.confirm("메뉴를 모두 지울까요?") && act("/items", "DELETE")}
          >
            메뉴 모두 지우기
          </button>
          <button
            type="button"
            className="btn-secondary !text-danger"
            onClick={() => window.confirm("방을 삭제할까요? 되돌릴 수 없어요.") && act("", "DELETE")}
          >
            방 삭제
          </button>
        </section>
      )}
    </>
  );
}
