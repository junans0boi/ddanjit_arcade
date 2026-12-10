"use client";

import { useEffect, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { ShareActions } from "@/components/ShareActions";
import { finishGame } from "@/components/quest/questStore";
import { WORDS } from "@/content/wordchain/words";
import { track } from "@/lib/analytics/track";
import { startSyllables } from "@/lib/wordchain/dueum";
import {
  buildDictionary,
  continuations,
  type GameState,
  lastSyllable,
  myWordCount,
  type Outcome,
  play,
  type Rejection,
  startGame,
  TURN_SECONDS,
  usedWords,
} from "@/lib/wordchain/game";
import { recordResult } from "@/lib/wordchain/wins";

const dict = buildDictionary(WORDS);

const REJECTIONS: Record<Rejection, string> = {
  shape: "두 글자 이상의 한글 단어를 써 주세요.",
  start: "앞 단어의 끝 글자로 시작해야 해요.",
  used: "이번 판에서 이미 나온 단어예요.",
  unknown: "이 게임의 단어 목록에 없는 말이에요. 다른 말을 써 보세요.",
  first: "첫 답에는 뒤를 이을 수 없는 말을 낼 수 없어요.",
};

const HEADLINES: Record<Outcome, string> = {
  win: "이겼어요! 컴퓨터가 이을 말이 없어요.",
  timeout: "시간이 다 됐어요.",
  giveup: "이번 판은 여기까지.",
};

export function WordChainGame() {
  const [game, setGame] = useState<GameState | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TURN_SECONDS);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const [wins, setWins] = useState(0);

  const playing = game !== null && game.outcome === null;

  function finish(next: GameState & { outcome: Outcome }) {
    setGame(next);
    setWins(recordResult(next.outcome === "win", () => window.localStorage));
    finishGame("wordchain");
  }

  function resetTimer() {
    setDeadline(Date.now() + TURN_SECONDS * 1000);
    setSecondsLeft(TURN_SECONDS);
  }

  function start() {
    setGame(startGame(dict));
    setInput("");
    setMessage("");
    resetTimer();
    track("start", "wordchain");
  }

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        window.clearInterval(timer);
        finish({ ...game, outcome: "timeout" });
      }
    }, 200);
    return () => window.clearInterval(timer);
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const word = input.trim();
    if (!game || !playing || !word) return;
    // 화면이 멈춰 있던 사이에 시간이 지났을 수 있다.
    if (Date.now() >= deadline) {
      finish({ ...game, outcome: "timeout" });
      return;
    }
    const { state, rejection } = play(dict, game, word);
    if (rejection) {
      setMessage(REJECTIONS[rejection]);
      return;
    }
    setInput("");
    setMessage("");
    if (state.outcome) finish({ ...state, outcome: state.outcome });
    else {
      setGame(state);
      resetTimer();
    }
  }

  if (!game) {
    return (
      <>
        <p className="text-text-muted">
          컴퓨터가 먼저 말을 꺼내요. 끝 글자를 이어 {TURN_SECONDS}초 안에 답하세요. 소리는 나지 않아요.
        </p>
        <button type="button" className="btn-primary" onClick={start}>
          시작하기
        </button>
      </>
    );
  }

  const last = game.turns[game.turns.length - 1].word;
  const history = (
    <ol reversed aria-label="나온 단어" className="flex flex-col gap-1">
      {[...game.turns].reverse().map((turn) => (
        <li key={turn.word} className={`flex gap-2 ${turn.by === "me" ? "justify-end" : ""}`}>
          <span className="card py-2">
            <span className="mr-2 text-xs text-text-muted">{turn.by === "me" ? "나" : "컴퓨터"}</span>
            {turn.word}
          </span>
        </li>
      ))}
    </ol>
  );

  if (game.outcome) {
    const count = myWordCount(game.turns);
    const examples = game.outcome === "win" ? [] : continuations(dict, last, usedWords(game.turns)).slice(0, 3);
    return (
      <>
        <section className="card flex flex-col gap-2" aria-live="polite">
          <h2 className="text-lg font-bold">{HEADLINES[game.outcome]}</h2>
          <p className="text-text-muted">
            이번 판에서 낸 단어 {count}개 · 이긴 횟수 {wins}번
          </p>
          {examples.length > 0 && (
            <p className="text-sm text-text-muted">
              「{last}」 다음에는 이런 말이 있었어요: {examples.join(", ")}
            </p>
          )}
        </section>
        <button type="button" className="btn-primary" onClick={start}>
          한 판 더
        </button>
        <ShareActions
          card={{
            eyebrow: "끝말잇기 · 컴퓨터 대결",
            title: `이긴 횟수 ${wins}번`,
            score: game.outcome === "win" ? "이번 판 승리" : `이번 판 ${count}단어`,
            description: "30초 안에 끝 글자를 이어 보세요.",
          }}
          shareUrl="/wordchain"
          shareText="끝말잇기로 컴퓨터를 이겨 보세요."
          fileName="ddanjit-wordchain"
          slug="wordchain"
        />
        {history}
        <AdSlot />
      </>
    );
  }

  const starts = startSyllables(lastSyllable(last));
  return (
    <>
      <div className="card flex flex-col items-center gap-2 text-center">
        <p className="text-sm text-text-muted">컴퓨터</p>
        <p className="text-3xl font-extrabold" aria-live="polite">
          {last}
        </p>
        <p className="text-text-muted">
          <strong className="text-accent">{starts.join(" 또는 ")}</strong>(으)로 시작하는 말
        </p>
        <p role="timer" className={`text-lg font-bold ${secondsLeft <= 5 ? "text-danger" : ""}`}>
          {secondsLeft}초
        </p>
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input
          className="field"
          aria-label="내 단어"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={20}
        />
        <button type="submit" className="btn-primary w-24 shrink-0">
          내기
        </button>
      </form>
      <p className="min-h-6 text-sm text-danger" aria-live="polite">
        {message}
      </p>
      <button type="button" className="btn-secondary" onClick={() => finish({ ...game, outcome: "giveup" })}>
        포기하기
      </button>
      {history}
    </>
  );
}
