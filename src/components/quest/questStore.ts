"use client";

import { useSyncExternalStore } from "react";
import { track } from "@/lib/analytics/track";
import { GAMES } from "@/lib/games";
import {
  complete,
  doneToday,
  parseState,
  QUEST_LABELS,
  questsFor,
  record,
  streak,
  type QuestState,
} from "@/lib/quest/quest";
import { kstDate } from "@/lib/time";
import { parseWins, WINS_KEY } from "@/lib/wordchain/wins";

/** 이 브라우저에만 저장한다. 서버로 보내지 않는다. */
const KEY = "ddanjit:quest";
const OPEN_SLUGS = GAMES.filter((game) => game.open).map((game) => game.slug);

const listeners = new Set<() => void>();
/** 저장소를 못 쓰는 브라우저에서도 이번 방문 동안은 남게 한다. */
let memory: string | null = null;

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return key === KEY ? memory : null;
  }
}

function write(state: QuestState) {
  const raw = JSON.stringify(state);
  memory = raw;
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // 사생활 보호 모드 등. memory를 쓴다.
  }
  listeners.forEach((listener) => listener());
}

export interface QuestView {
  today: string;
  quests: string[];
  done: string[];
  stamps: string[];
  streak: number;
  /** 콘텐츠별 기록. 끝말잇기는 이긴 횟수 */
  records: Record<string, number>;
}

let cacheKey = "";
let cache: QuestView | null = null;

function snapshot(): QuestView {
  const today = kstDate();
  const raw = readRaw(KEY);
  const winsRaw = readRaw(WINS_KEY);
  const key = `${today}|${raw}|${winsRaw}`;
  if (cache && key === cacheKey) return cache;
  const state = parseState(raw);
  const wins = parseWins(winsRaw);
  cacheKey = key;
  cache = {
    today,
    quests: questsFor(today, OPEN_SLUGS),
    done: doneToday(state, today),
    stamps: state.stamps,
    streak: streak(state.stamps, today),
    records: wins > 0 ? { ...state.records, wordchain: wins } : state.records,
  };
  return cache;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // 다른 탭에서 한 판 끝낸 것과 자정 넘김을 따라간다.
  window.addEventListener("storage", listener);
  const timer = window.setInterval(listener, 60_000);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
    window.clearInterval(timer);
  };
}

/** 서버 렌더와 첫 그리기에서는 null */
export function useQuest(): QuestView | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export interface Celebration {
  kind: "progress" | "stamp";
  done: number;
  total: number;
  label: string;
  streak: number;
}

const celebrationListeners = new Set<(event: Celebration) => void>();

export function subscribeCelebration(listener: (event: Celebration) => void) {
  celebrationListeners.add(listener);
  return () => {
    celebrationListeners.delete(listener);
  };
}

/**
 * 한 판이 끝났을 때 게임이 부른다. 방문 측정(complete)도 함께 보낸다.
 * best는 최고 기록으로, add는 누적 기록으로 남긴다.
 */
export function finishGame(slug: string, extra: { best?: number; add?: number } = {}) {
  track("complete", slug);
  const today = kstDate();
  const quests = questsFor(today, OPEN_SLUGS);
  let state = parseState(readRaw(KEY));
  if (extra.best) state = record(state, slug, extra.best, "best");
  if (extra.add) state = record(state, slug, extra.add, "add");
  const result = complete(state, slug, today, quests);
  write(result.state);
  if (!result.progressed) return;
  const event: Celebration = {
    kind: result.stamped ? "stamp" : "progress",
    done: result.state.done.length,
    total: quests.length,
    label: QUEST_LABELS[slug] ?? slug,
    streak: streak(result.state.stamps, today),
  };
  celebrationListeners.forEach((listener) => listener(event));
}
