"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addResults,
  type Answer,
  answerOn,
  type DayResult,
  EMPTY,
  missingDays,
  NUNCHI_KEY,
  type NunchiState,
  parseResult,
  parseState,
  updateAnswer,
} from "@/lib/nunchi/nunchi";
import { readStored, useStored, writeStored } from "@/lib/storage";

/** 저장값을 막 읽어 고친다. 요청을 기다리는 동안 다른 탭이 바꿨을 수 있다. */
export function changeNunchi(change: (state: NunchiState) => NunchiState) {
  writeStored(NUNCHI_KEY, change(readStored(NUNCHI_KEY, parseState, EMPTY)));
}

async function request(url: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchResult(day: string): Promise<DayResult | null> {
  try {
    const response = await request(`/api/nunchi?day=${day}`);
    return response.ok ? parseResult(await response.json()) : null;
  } catch {
    return null;
  }
}

/** 저장된 기록과 지난 결과. 모자란 결과를 받아 이 브라우저에 남긴다. */
export function useNunchi(today: string | null) {
  const [state, , ready] = useStored(NUNCHI_KEY, parseState, EMPTY);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const missing = today && ready ? missingDays(state, today).join() : "";

  useEffect(() => {
    if (!today || !missing) return;
    let cancelled = false;
    const days = missing.split(",");
    Promise.all(days.map(fetchResult)).then((results) => {
      if (cancelled) return;
      const got = Object.fromEntries(days.flatMap((day, i) => (results[i] ? [[day, results[i]]] : [])));
      if (Object.keys(got).length > 0) changeNunchi((current) => addResults(current, got, today));
      setFailed(missing);
    });
    return () => {
      cancelled = true;
    };
  }, [today, missing, attempt]);

  const retry = useCallback(() => {
    setFailed(null);
    setAttempt((n) => n + 1);
  }, []);

  return { state, ready, resultsFailed: missing !== "" && failed === missing, retry };
}

export type SendStatus = "idle" | "sending" | "failed" | "wrong-day";

/** 답을 한 번 보낸다. 받았다는 응답을 봐야 보낸 것으로 적는다. */
export function useSend() {
  const [status, setStatus] = useState<SendStatus>("idle");

  const send = useCallback(async ({ day, choice, guess }: Pick<Answer, "day" | "choice" | "guess">) => {
    setStatus("sending");
    try {
      const response = await request("/api/nunchi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ day, choice, guess }),
        keepalive: true,
      });
      if (response.ok) {
        changeNunchi((state) => (answerOn(state, day) ? updateAnswer(state, day, { sent: true }) : state));
        setStatus("idle");
      } else {
        setStatus(response.status === 409 ? "wrong-day" : "failed");
      }
    } catch {
      setStatus("failed");
    }
  }, []);

  return { status, send };
}
