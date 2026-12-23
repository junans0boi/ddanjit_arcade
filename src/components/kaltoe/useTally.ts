"use client";

import { useEffect, useState } from "react";
import { EMPTY_STORE, KALTOE_KEY, parseStore, pendingGrade, settleExit, withDay } from "@/lib/kaltoe/record";
import { parseTally, type Tally } from "@/lib/kaltoe/tally";
import { readStored, writeStored } from "@/lib/storage";

async function request(url: string, init?: RequestInit): Promise<Response | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function read(response: Response | null): Promise<Tally | null> {
  try {
    return response?.ok ? parseTally(await response.json()) : null;
  } catch {
    return null;
  }
}

const loadDay = (date: string) => readStored(KALTOE_KEY, parseStore, EMPTY_STORE).days[date];

/** 저장값을 막 읽어 고친다. 요청을 기다리는 동안 걸음이 더 적혔을 수 있다. */
function settle(date: string, accepted: boolean) {
  const store = readStored(KALTOE_KEY, parseStore, EMPTY_STORE);
  const day = store.days[date];
  if (day) writeStored(KALTOE_KEY, withDay(store, date, settleExit(day, accepted)));
}

/** 보낼 등급이 있으면 보내면서 집계를 받고, 없으면 집계만 받는다. 어떤 실패든 null */
async function load(date: string, isToday: boolean): Promise<Tally | null> {
  const day = loadDay(date);
  const grade = isToday && day ? pendingGrade(day) : null;
  if (grade) {
    const response = await request("/api/kaltoe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day: date, grade }),
      keepalive: true,
    });
    // 받았다는 응답을 봐야 보낸 것으로 적는다. 날짜가 지났으면 다시 보내 봐야 소용없다.
    if (response?.ok) settle(date, true);
    else if (response?.status === 400 || response?.status === 409) settle(date, false);
    if (response?.ok) return read(response);
  }
  return read(await request(`/api/kaltoe?day=${date}`));
}

/** 같은 판의 요청이 겹치지 않게 한다. 두 번 보내면 한 사람이 둘로 세진다. */
const loading = new Map<string, Promise<Tally | null>>();

function loadOnce(date: string, isToday: boolean): Promise<Tally | null> {
  const going = loading.get(date);
  if (going) return going;
  const promise = load(date, isToday).finally(() => loading.delete(date));
  loading.set(date, promise);
  return promise;
}

/**
 * 그 판을 나간 사람들의 등급 분포. 나간 뒤에만 묻는다.
 * 사람이 모자라거나 서버가 답하지 않으면 null이고, 화면은 그 자리를 비운다.
 */
export function useTally(date: string, isToday: boolean, out: boolean): Tally | null {
  const [tally, setTally] = useState<Tally | null>(null);

  useEffect(() => {
    if (!out) return;
    let cancelled = false;
    loadOnce(date, isToday).then((got) => {
      if (!cancelled && got) setTally(got);
    });
    return () => {
      cancelled = true;
    };
  }, [date, isToday, out]);

  return tally;
}
