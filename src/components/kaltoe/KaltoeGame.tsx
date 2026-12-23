"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { finishGame } from "@/components/attendance/attendance";
import { GameShell } from "@/components/GameShell";
import { caughtLine } from "@/content/kaltoe/lines";
import { track } from "@/lib/analytics/track";
import { type Daily, dateOf, puzzleFor } from "@/lib/kaltoe/daily";
import { describe, GUARD_NAMES } from "@/lib/kaltoe/describe";
import {
  catcherOf,
  type Cell,
  columnOf,
  dangerNext,
  FACINGS,
  type Move,
  neighbor,
  rowOf,
  type State,
  targetOf,
} from "@/lib/kaltoe/puzzle";
import {
  advance,
  type DayRecord,
  EMPTY_DAY,
  EMPTY_STORE,
  KALTOE_KEY,
  markFirstExit,
  parseStore,
  replay,
  retry,
  undo,
  withDay,
} from "@/lib/kaltoe/record";
import { caughtText, type Challenge, parseChallenge, titleOf } from "@/lib/kaltoe/result";
import { usePaused } from "@/lib/pause";
import { readStored, useStored, writeStored } from "@/lib/storage";
import { kstDate, WEEKDAYS, weekdayOf } from "@/lib/time";
import { useToday } from "@/lib/useToday";
import { Board } from "./Board";
import { DayList } from "./DayList";
import { Result } from "./Result";
import { useTally } from "./useTally";

/** 들킨 뒤 처음 자리로 가기까지, 나간 뒤 결과가 나오기까지 */
const CAUGHT_MS = 780;
const LEAVE_MS = 600;

const KEYS: Record<string, Move> = {
  ArrowUp: "up",
  ArrowRight: "right",
  ArrowDown: "down",
  ArrowLeft: "left",
  Space: "wait",
};

/** 잠깐 보여 주는 장면. 기록은 이미 저장됐고 화면만 붙잡아 둔다. */
interface Scene {
  state: State;
  bubble?: { guard: number; line: string };
}

const noSubscribe = () => () => {};
/** 주소의 도전 값. 정적으로 만든 화면이라 첫 그리기에서는 비어 있다. */
const useSearch = () => useSyncExternalStore(noSubscribe, () => window.location.search, () => "");

export function KaltoeGame() {
  const today = useToday();
  const search = useSearch();
  const [store, , ready] = useStored(KALTOE_KEY, parseStore, EMPTY_STORE);
  const [picked, setPicked] = useState<string | null>(null);

  const link = today ? parseChallenge(search, today) : null;
  const date = picked ?? (link ? dateOf(link.no) : today);
  const daily = date ? puzzleFor(date) : null;
  // 최단보다 짧은 기록은 있을 수 없다.
  const challenge = link && daily && link.no === daily.no && link.steps >= daily.best ? link : null;

  return (
    <GameShell
      title="칼퇴"
      rulesHref="/kaltoe/rules"
      tone="night"
      aside={
        today && date && ready ? <DayList today={today} selected={date} days={store.days} onSelect={setPicked} /> : <div />
      }
    >
      {today && daily && ready ? (
        <Play
          key={daily.date}
          daily={daily}
          isToday={daily.date === today}
          day={store.days[daily.date] ?? EMPTY_DAY}
          guided={store.guided}
          challenge={challenge}
          // 하는 도중에 자정이 지나도 판이 바뀌지 않게 붙든다.
          onStart={() => setPicked(daily.date)}
          onToday={() => {
            setPicked(today);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : (
        <div className="mx-auto mt-28 aspect-3/4 w-full max-w-[max(16.5rem,calc((100dvh-15.5rem)*0.75))] rounded-xl bg-floor" />
      )}
    </GameShell>
  );
}

interface PlayProps {
  daily: Daily;
  isToday: boolean;
  day: DayRecord;
  guided: boolean;
  challenge: Challenge | null;
  onStart: () => void;
  onToday: () => void;
}

const loadStore = () => readStored(KALTOE_KEY, parseStore, EMPTY_STORE);

function Play({ daily, isToday, day, guided, challenge, onStart, onToday }: PlayProps) {
  const { date, no, puzzle, best } = daily;
  const [scene, setScene] = useState<Scene | null>(null);
  const [nope, setNope] = useState<{ cell: Cell | null; active: boolean; count: number }>({
    cell: null,
    active: false,
    count: 0,
  });
  /** 이 화면에서 방금 끝냈는가. 결과로 초점을 옮길 때 쓴다. */
  const [justFinished, setJustFinished] = useState(false);
  const paused = usePaused();
  const root = useRef<HTMLDivElement>(null);

  const state = scene?.state ?? replay(puzzle, day.moves);
  const showResult = state.status === "out" && !scene;
  // 문을 나서는 장면 동안 미리 받아 두면 결과가 뜬 뒤에 화면이 밀리지 않는다.
  const tally = useTally(date, isToday, state.status === "out");

  useEffect(() => {
    if (!scene || paused) return;
    const timer = window.setTimeout(() => setScene(null), scene.bubble ? CAUGHT_MS : LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [scene, paused]);

  const save = (next: DayRecord) => writeStored(KALTOE_KEY, withDay(loadStore(), date, next));
  const endGuide = () => writeStored(KALTOE_KEY, { ...loadStore(), guided: true });

  function block(cell: Cell | null) {
    if (scene) return;
    setNope(({ count }) => ({ cell, active: true, count: count + 1 }));
  }

  function move(direction: Move) {
    if (scene) return;
    // 빠르게 이어 누르면 다시 그리기 전일 수 있어 저장된 값에서 이어 간다.
    const before = loadStore().days[date] ?? EMPTY_DAY;
    const { day: next, state: after } = advance(puzzle, before, direction);
    if (next === before) {
      if (after.status === "playing") block(neighbor(after.at, direction));
      return;
    }
    if (!before.started) track("start", "kaltoe");
    onStart();
    setNope((last) => ({ ...last, active: false }));
    // 집계에는 오늘 판을 처음 나간 등급만 보낸다. 자정이 지난 판은 지난 판이다.
    save(markFirstExit(before, next, best, date === kstDate()));
    if (!guided && after.hasBag && (after.steps > 2 || next.caught > 0)) endGuide();
    if (after.status === "caught") {
      setScene({ state: after, bubble: { guard: catcherOf(after), line: caughtLine(no, before.caught) } });
    }
    if (after.status === "out") {
      setScene({ state: after });
      setJustFinished(true);
      // 도장과 완주는 판마다 처음 나갔을 때 한 번만 센다. 자정이 지난 판은 지난 판이다.
      if (before.best === null) finishGame("kaltoe", { stamp: date === kstDate() });
    }
  }

  function goBack() {
    if (scene || showResult) return;
    setNope((last) => ({ ...last, active: false }));
    save(undo(loadStore().days[date] ?? EMPTY_DAY));
  }

  function restart() {
    setJustFinished(false);
    save(retry(day));
    root.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (showResult || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
    if (document.querySelector("dialog[open]")) return;
    const onControl = event.target instanceof Element && event.target.closest("a, button") !== null;
    const direction = KEYS[event.code];
    if (direction && !(direction === "wait" && onControl)) {
      event.preventDefault();
      // 누르고 있다가 시선으로 뛰어들지 않게 한 번에 한 걸음만 간다.
      if (!event.repeat) move(direction);
    } else if (event.code === "KeyZ") {
      event.preventDefault();
      goBack();
    }
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  const guide = guided || scene ? null : guideFor(daily, state, day.caught);

  return (
    <div ref={root} tabIndex={-1} className="flex flex-col gap-3 outline-none! [@media(max-height:600px)]:gap-1">
      <p className="sr-only" aria-live="polite">
        {scene?.bubble
          ? `들켰어요. ${GUARD_NAMES[scene.bubble.guard]}: ${scene.bubble.line} 처음 자리로 돌아가요.`
          : state.status === "out"
            ? "나갔어요!"
            : describe(state)}
      </p>

      {showResult ? (
        <Result
          daily={daily}
          isToday={isToday}
          day={day}
          steps={state.steps}
          challenge={challenge}
          tally={tally}
          focus={justFinished}
          onRetry={restart}
          onToday={onToday}
        />
      ) : (
        <>
          <div className="mx-auto flex min-h-12 w-full max-w-md items-end justify-between gap-3">
            <p className="font-display text-lg">
              {titleOf(no).replace("칼퇴 ", "")}
              <span className="text-muted"> · {WEEKDAYS[weekdayOf(date)]}요일</span>
            </p>
            <p className="font-display text-lg text-muted">
              걸음 <span className="text-3xl leading-none text-fg tabular-nums">{state.steps}</span> / 최단 {best}
              {day.caught > 0 && <span className="ml-3 text-danger-ink">들킴 {day.caught}</span>}
            </p>
          </div>

          <div className="mx-auto flex min-h-11 w-full max-w-md items-center justify-between gap-2">
            <p>{guide?.text ?? hintFor(state, scene, challenge)}</p>
            {guide && (
              <button type="button" onClick={endGuide} className="min-h-11 shrink-0 px-2 text-muted underline">
                건너뛰기
              </button>
            )}
          </div>

          <Board state={state} onMove={move} onBlocked={block} bubble={scene?.bubble} finger={guide?.finger} nope={nope} />

          <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2.5">
            <button
              type="button"
              className="btn-secondary min-h-14 [@media(max-height:600px)]:min-h-11"
              disabled={state.steps === 0 || scene !== null}
              onMouseDown={(event) => event.preventDefault()}
              onClick={goBack}
            >
              되돌리기
            </button>
            <button
              type="button"
              className="btn-secondary min-h-14 [@media(max-height:600px)]:min-h-11"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => move("wait")}
            >
              가만히 한 걸음
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const distance = (a: Cell, b: Cell) => Math.abs(columnOf(a) - columnOf(b)) + Math.abs(rowOf(a) - rowOf(b));

/** 처음 온 사람에게 판 위에서 보여 주는 세 단계: 움직이기, 빗금, 가방 */
function guideFor({ puzzle }: Daily, state: State, caught: number): { text: string; finger?: Cell } | null {
  if (state.status !== "playing") return null;
  const danger = dangerNext(state);
  if (state.steps === 0 && caught === 0) {
    // 안전한 옆 칸 가운데 가방에 가장 가까운 칸
    const [finger] = FACINGS.map((move) => targetOf(puzzle, state.at, move))
      .filter((cell) => cell !== null && !danger.has(cell))
      .sort((a, b) => distance(a as Cell, puzzle.bag) - distance(b as Cell, puzzle.bag));
    return { text: "옆 칸을 눌러 한 걸음 가 보세요.", finger: finger ?? undefined };
  }
  if (state.steps <= 2 && caught === 0) {
    return { text: "빗금은 곧 부장님이 볼 칸이에요." };
  }
  return state.hasBag ? null : { text: "가방부터 챙기고, 문으로 나가요.", finger: puzzle.bag };
}

function hintFor(state: State, scene: Scene | null, challenge: Challenge | null): string {
  if (scene) return scene.bubble ? "들켰어요! 처음 자리로 돌아가요." : "퇴근!";
  const danger = dangerNext(state);
  if (danger.has(state.at)) {
    const stuck = FACINGS.every((move) => {
      const cell = targetOf(state.puzzle, state.at, move);
      return cell === null || danger.has(cell);
    });
    return stuck ? "피할 곳이 없어요. 되돌려 볼까요?" : "여기 있으면 들켜요. 비켜야 해요!";
  }
  if (state.at === state.puzzle.exit) return "가방을 두고 왔어요.";
  if (challenge && state.steps === 0) {
    return `친구는 ${challenge.steps}걸음, ${caughtText(challenge.caught)}. 이겨 볼까요?`;
  }
  return state.hasBag ? "챙겼어요. 이제 문으로!" : "가방을 챙겨서 문으로 나가요.";
}
