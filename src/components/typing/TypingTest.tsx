"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AdSlot } from "@/components/AdSlot";
import { ShareActions } from "@/components/ShareActions";
import { finishGame } from "@/components/quest/questStore";
import { SENTENCES } from "@/content/typing/sentences";
import { track } from "@/lib/analytics/track";
import {
  type Attempt,
  canSubmit,
  charStates,
  type CharState,
  isBulkInsert,
  pickRound,
  scoreAttempts,
} from "@/lib/typing/score";

const CHAR_STYLE: Record<CharState, string> = {
  correct: "text-success",
  wrong: "text-danger underline decoration-2 underline-offset-4",
  pending: "text-accent underline underline-offset-4",
  untyped: "",
};

const BLOCKED_INPUT = ["insertFromPaste", "insertFromDrop", "insertFromYank", "insertReplacementText"];

export function TypingTest() {
  const [round, setRound] = useState<string[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [typed, setTyped] = useState("");
  const [notice, setNotice] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const startedAt = useRef<number | null>(null);

  const index = attempts.length;
  const target = round[index];
  const finished = round.length > 0 && index === round.length;

  function start() {
    // 누른 동작 안에서 입력칸에 초점을 줘야 휴대폰 자판이 열린다.
    flushSync(() => {
      setRound(pickRound(SENTENCES));
      setAttempts([]);
      setTyped("");
      setNotice("");
    });
    startedAt.current = null;
    box.current?.focus();
    track("start", "typing");
  }

  function block(event: React.SyntheticEvent) {
    event.preventDefault();
    setNotice("붙여넣기는 막아 두었어요. 직접 입력해 주세요.");
  }

  function onChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const next = event.target.value.replace(/\n/g, "");
    const inputType = (event.nativeEvent as InputEvent).inputType;
    if (BLOCKED_INPUT.includes(inputType) || isBulkInsert(typed, next)) {
      setNotice("붙여넣기와 자동 입력은 막아 두었어요.");
      return;
    }
    if (next && startedAt.current === null) startedAt.current = performance.now();
    setNotice("");
    setTyped(next);
  }

  function submit() {
    const value = box.current?.value ?? "";
    if (!target || !value) return;
    if (!canSubmit(target, value)) {
      setNotice("문장을 끝까지 입력해 주세요.");
      box.current?.focus();
      return;
    }
    const ms = performance.now() - (startedAt.current ?? performance.now());
    const done = [...attempts, { target, typed: value, ms }];
    startedAt.current = null;
    flushSync(() => {
      setAttempts(done);
      setTyped("");
      setNotice("");
    });
    if (done.length === round.length) finishGame("typing", { best: scoreAttempts(done).cpm });
    else box.current?.focus();
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    // 한글 조합 중에 누른 Enter는 조합이 끝난 뒤의 값으로 제출한다.
    // 두 번 불려도 두 번째는 빈칸이라 넘어간다.
    window.setTimeout(submit, 0);
  }

  if (round.length === 0) {
    return (
      <div className="card flex flex-col gap-4">
        <p>문장 5개를 따라 치면 분당 타수와 정확도를 알려 드려요. 시간은 문장마다 첫 글자를 칠 때부터 잽니다.</p>
        <button type="button" className="btn-primary" onClick={start}>
          시작
        </button>
      </div>
    );
  }

  if (finished) {
    const { cpm, accuracy } = scoreAttempts(attempts);
    return (
      <>
        <div className="card py-8 text-center" aria-live="polite">
          <p className="text-5xl font-extrabold tabular-nums">분당 {cpm}타</p>
          <p className="mt-2 text-lg font-bold">정확도 {accuracy}%</p>
        </div>
        <ShareActions
          card={{
            eyebrow: "타자 속도 테스트",
            emoji: "⌨️",
            title: `분당 ${cpm}타`,
            score: `정확도 ${accuracy}%`,
            description: `${round.length}문장 · 두벌식 자모 기준`,
          }}
          shareUrl="/typing"
          shareText={`타자 테스트 분당 ${cpm}타, 정확도 ${accuracy}%`}
          fileName="typing-test"
          slug="typing"
        />
        <button type="button" className="btn-secondary" onClick={start}>
          다시 하기
        </button>
        <AdSlot />
      </>
    );
  }

  const states = charStates(target, typed);
  return (
    <>
      <p className="text-sm text-text-muted">
        {index + 1} / {round.length}
      </p>
      <p id="typing-target" className="card text-xl leading-9 font-bold select-none">
        {[...target].map((char, i) => (
          <span key={i} className={CHAR_STYLE[states[i]]}>
            {char}
          </span>
        ))}
      </p>
      <textarea
        ref={box}
        className="field text-lg"
        rows={3}
        value={typed}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onPaste={block}
        onDrop={block}
        aria-label="따라 입력하기"
        aria-describedby="typing-target"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="next"
      />
      <p className="min-h-5 text-sm text-danger" aria-live="polite">
        {notice}
      </p>
      <button type="button" className="btn-primary" onClick={submit} disabled={!canSubmit(target, typed)}>
        {index + 1 === round.length ? "결과 보기 (Enter)" : "다음 문장 (Enter)"}
      </button>
    </>
  );
}
