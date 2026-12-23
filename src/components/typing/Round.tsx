"use client";

import { useEffect, useRef, useState } from "react";
import { finishGame } from "@/components/attendance/attendance";
import { rememberTyping } from "@/components/records/records";
import { Person } from "@/components/office";
import { SENTENCES } from "@/content/typing/sentences";
import { track } from "@/lib/analytics/track";
import { ATTENDANCE_KEY, EMPTY, parseAttendance } from "@/lib/attendance/attendance";
import { subscribePause } from "@/lib/pause";
import { readStored, writeStored } from "@/lib/storage";
import { rankOf, RANKS } from "@/lib/typing/rank";
import {
  type Attempt,
  canSubmit,
  charStates,
  type CharState,
  isBlockedInput,
  isComplete,
  judge,
  parseRecent,
  pickRound,
  remember,
  type Score,
  scoreAttempts,
} from "@/lib/typing/score";
import { elapsed, pause, resume, startWatch, type Watch } from "@/lib/typing/stopwatch";
import type { RoundResult } from "./Result";

const RECENT_KEY = "ddanjit:typing";
const NO_RECENT: number[] = [];
/** 이만큼 치기 전에는 속도가 크게 흔들려 보여 주지 않는다. */
const LIVE_AFTER = 8;

const CHAR_STYLE: Record<CharState, string> = {
  correct: "text-lamp",
  wrong: "rounded-sm bg-danger/35 text-danger-ink underline decoration-2 underline-offset-4",
  pending: "underline decoration-lamp decoration-2 underline-offset-4",
  untyped: "",
};

export function Round({ challenge, onFinish }: { challenge: number | null; onFinish: (result: RoundResult) => void }) {
  const [picked] = useState(() => pickRound(SENTENCES.length, readStored(RECENT_KEY, parseRecent, NO_RECENT)));
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [typed, setTyped] = useState("");
  const [notice, setNotice] = useState("");
  const [live, setLive] = useState<Score | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const watch = useRef<Watch | null>(null);

  const index = attempts.length;
  const target = SENTENCES[picked[index]] ?? "";

  // 보스 화면이 뜨거나 탭이 숨은 동안은 시간을 재지 않는다.
  useEffect(
    () =>
      subscribePause((paused) => {
        if (watch.current) watch.current = (paused ? pause : resume)(watch.current, performance.now());
      }),
    [],
  );

  // 지금 속도는 1초에 한 번만 고친다. 글자마다 바뀌면 눈이 간다.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const value = box.current?.value ?? "";
      const now = [...attempts];
      if (watch.current && value) {
        const goal = [...target].slice(0, [...value].length).join("");
        now.push({ target: goal, typed: value, ms: elapsed(watch.current, performance.now()) });
      }
      const count = now.reduce((sum, attempt) => sum + attempt.typed.length, 0);
      if (count >= LIVE_AFTER) setLive(scoreAttempts(now));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attempts, target]);

  function block(event: React.SyntheticEvent) {
    event.preventDefault();
    setNotice("붙여넣기는 반려됐어요. 직접 쳐 주세요.");
  }

  function onChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    // 문장을 넘긴 뒤 습관처럼 누른 띄어쓰기는 받지 않는다.
    const next = event.target.value.replace(/\n/g, "").trimStart();
    const { inputType, isComposing } = event.nativeEvent as InputEvent;
    if (isBlockedInput(inputType, typed, next)) {
      setNotice("붙여넣기와 자동 입력은 반려됐어요. 직접 쳐 주세요.");
      return;
    }
    if (next && !watch.current) {
      watch.current = startWatch(performance.now());
      if (index === 0) {
        track("start", "typing");
        writeStored(RECENT_KEY, remember(readStored(RECENT_KEY, parseRecent, NO_RECENT), picked));
      }
    }
    setTyped(next);
    if (isComplete(target, next) && !isComposing) {
      submit(next);
      return;
    }
    setNotice(
      [...next].length >= [...target].length && !isComposing
        ? "틀린 글자가 있어요. 고치거나 아래 버튼으로 넘겨요."
        : "",
    );
  }

  function submit(value: string) {
    if (!value || !watch.current) return;
    if (!canSubmit(target, value)) {
      setNotice("아직 남았어요. 조금만 더 쳐 주세요.");
      box.current?.focus();
      return;
    }
    const done = [...attempts, { target, typed: value, ms: elapsed(watch.current, performance.now()) }];
    watch.current = null;
    if (done.length === picked.length) {
      const score = scoreAttempts(done);
      const previous = readStored(ATTENDANCE_KEY, parseAttendance, EMPTY).best.typing;
      const { isNewBest } = finishGame("typing", judge(score) === "ok" ? { best: score.cpm } : undefined);
      if (isNewBest) rememberTyping(score);
      onFinish({ score, previous, isNewBest });
      return;
    }
    setAttempts(done);
    setTyped("");
    setNotice("");
    box.current?.focus();
  }

  // 한글 조합 중에 누른 Enter는 조합이 끝난 뒤의 값으로 넘긴다. 두 번 불려도 두 번째는 빈칸이라 지나간다.
  const submitLater = () => window.setTimeout(() => submit(box.current?.value ?? ""), 0);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submitLater();
  }

  function onCompositionEnd() {
    window.setTimeout(() => {
      const value = box.current?.value ?? "";
      if (isComplete(target, value)) submit(value);
    }, 0);
  }

  const rank = live ? rankOf(live) : RANKS[0];
  const states = charStates(target, typed);
  const cursor = states.indexOf("untyped");

  return (
    <>
      <div className="flex items-center gap-3">
        <Person role="me" color={rank.color} className="size-16 shrink-0" />
        <div className="min-w-0 flex-1">
          {live ? (
            <>
              <p className="text-sm text-muted">지금 속도라면</p>
              <p className="font-display text-xl leading-tight">{rank.title}</p>
            </>
          ) : (
            <>
              <p className="font-display text-xl leading-tight">문장 세 개로 직급을 재요</p>
              <p className="text-sm text-muted">
                {challenge === null ? "첫 글자를 치면 시간이 가요" : `상대는 분당 ${challenge}타예요`}
              </p>
            </>
          )}
        </div>
        {live && (
          <p className="shrink-0 text-right font-display text-3xl leading-none tabular-nums">
            {live.cpm}
            <span className="text-base text-muted"> 타</span>
          </p>
        )}
      </div>

      <div
        role="progressbar"
        aria-label="문장"
        aria-valuemin={1}
        aria-valuemax={picked.length}
        aria-valuenow={index + 1}
        className="grid grid-cols-3 gap-1.5"
      >
        {picked.map((id, i) => {
          const part = i < index ? 1 : i > index ? 0 : Math.min(1, [...typed].length / [...target].length);
          return (
            <span key={id} className="h-2 overflow-hidden rounded-full bg-surface">
              <span
                className="block h-full origin-left rounded-full bg-lamp transition-transform duration-150"
                style={{ transform: `scaleX(${part})` }}
              />
            </span>
          );
        })}
      </div>

      <p
        id="typing-target"
        className="min-h-[7.5rem] pt-1 text-2xl leading-10 font-bold select-none lg:min-h-24 lg:text-3xl lg:leading-12"
        onClick={() => box.current?.focus()}
      >
        <span className="sr-only">{target}</span>
        <span aria-hidden="true">
          {[...target].map((char, i) => (
            <span key={i} className={`${CHAR_STYLE[states[i]]} ${i === cursor ? "border-b-3 border-lamp" : ""}`}>
              {char}
            </span>
          ))}
        </span>
      </p>

      <textarea
        ref={box}
        className="field resize-none text-xl"
        rows={2}
        value={typed}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onCompositionEnd={onCompositionEnd}
        onPaste={block}
        onDrop={block}
        placeholder="여기에 그대로 따라 치세요"
        aria-label="따라 치기"
        aria-describedby="typing-target"
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="next"
      />
      <p className="-mt-2 min-h-6 text-danger-ink" aria-live="polite">
        {notice}
      </p>
      <button type="button" className="btn-secondary" onClick={submitLater} disabled={!canSubmit(target, typed)}>
        {index + 1 === picked.length ? "이대로 제출하기" : "이대로 다음 문장"}
      </button>
    </>
  );
}
