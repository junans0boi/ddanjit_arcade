"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { callApi, forgetKey, loadKey, LunchError, saveKey } from "@/lib/lunch/client";
import { isToken, POLL_MS, type RoomView } from "@/lib/lunch/rules";

/** 관리 링크의 #k= 를 받아 저장하고, 저장에 성공하면 주소에서 지운다. */
function takeKeyFromHash(roomId: string): boolean {
  const key = new URLSearchParams(window.location.hash.slice(1)).get("k");
  if (!isToken(key)) return false;
  // 지운 뒤에는 주소를 복사해도 참가 링크가 된다.
  if (saveKey(roomId, key)) window.history.replaceState(null, "", window.location.pathname);
  return true;
}

export interface Room {
  room: RoomView | null;
  /** 방이 없거나 만료됨 */
  gone: string;
  /** 조회·변경 실패 안내 */
  error: string;
  /** 처음 조회했을 때의 결과 순번. 이 결과는 애니메이션 없이 보여준다. */
  firstSeq: number;
  /** 변경 요청. 성공하면 true */
  act: (path: string, method: string, body?: unknown) => Promise<boolean>;
}

/** 방을 몇 초마다 조회한다. 화면이 숨겨져 있으면 멈춘다. */
export function useRoom(roomId: string): Room {
  const [room, setRoom] = useState<RoomView | null>(null);
  const [firstSeq, setFirstSeq] = useState<number | null>(null);
  const [gone, setGone] = useState("");
  const [error, setError] = useState("");
  // 늦게 도착한 옛 응답이 새 화면을 덮지 않게 요청 순번을 센다.
  const sent = useRef(0);
  const applied = useRef(0);

  const request = useCallback(
    async (path: string, method: string, body?: unknown) => {
      const order = ++sent.current;
      const sentKey = loadKey(roomId);
      const next = await callApi<RoomView | undefined>(`/${encodeURIComponent(roomId)}${path}`, {
        method,
        roomId,
        body,
      });
      if (order < applied.current) return;
      applied.current = order;
      if (!next) {
        forgetKey(roomId);
        setGone("방을 삭제했어요.");
        return;
      }
      // 요청 뒤에 새로 저장한 키는 이 응답으로 판단하지 않는다.
      if (!next.isHost && sentKey && sentKey === loadKey(roomId)) {
        forgetKey(roomId);
        setError("관리 링크가 맞지 않아 참가자로 들어왔어요.");
      }
      setFirstSeq((prev) => prev ?? next.spin?.seq ?? 0);
      setRoom(next);
    },
    [roomId],
  );

  const fail = useCallback(
    (reason: unknown) => {
      if (reason instanceof LunchError && reason.code === "room_not_found") {
        forgetKey(roomId);
        setGone(reason.message);
      } else {
        setError(reason instanceof Error ? reason.message : "잠시 후 다시 시도해 주세요.");
      }
    },
    [roomId],
  );

  useEffect(() => {
    if (gone) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let stopped = false;
    let offline = false;

    async function poll() {
      clearTimeout(timer);
      if (running || stopped || document.hidden) return;
      running = true;
      try {
        await request("", "GET");
        if (offline) setError("");
        offline = false;
      } catch (reason) {
        offline = true;
        if (!stopped) fail(reason);
      }
      running = false;
      if (!stopped && !document.hidden) timer = setTimeout(poll, POLL_MS);
    }

    const onHash = () => {
      if (takeKeyFromHash(roomId)) void poll();
    };
    takeKeyFromHash(roomId);
    void poll();
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("hashchange", onHash);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("hashchange", onHash);
    };
  }, [roomId, gone, request, fail]);

  const act = useCallback(
    async (path: string, method: string, body?: unknown) => {
      setError("");
      try {
        await request(path, method, body);
        return true;
      } catch (reason) {
        fail(reason);
        return false;
      }
    },
    [request, fail],
  );

  return { room, gone, error, firstSeq: firstSeq ?? 0, act };
}
