"use client";

import { useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { ShareActions } from "@/components/ShareActions";
import { finishGame } from "@/components/quest/questStore";
import { AS_OF, PLAYERS } from "@/content/players/players";
import { track } from "@/lib/analytics/track";
import {
  addAttempt,
  emojiRow,
  findPlayers,
  hintsFor,
  isCorrect,
  isOver,
  isSolved,
  MAX_ATTEMPTS,
  openHintCount,
  pickPlayer,
  resultText,
  type Round,
} from "@/lib/players/game";

const NAMES = PLAYERS.map((player) => player.name).sort((a, b) => a.localeCompare(b, "ko"));

function Source() {
  return (
    <p className="text-xs text-text-muted">
      {AS_OF} 기준 정보예요. 소속팀은 바뀔 수 있어요. 출처:{" "}
      <a href="https://www.wikidata.org" className="underline" rel="noreferrer" target="_blank">
        Wikidata
      </a>{" "}
      (CC0)
    </p>
  );
}

export function PlayersGame() {
  const [round, setRound] = useState<Round | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");

  function start() {
    const answer = pickPlayer(PLAYERS, seen);
    setSeen(new Set([...seen, answer.id]));
    setRound({ answer, attempts: [] });
    setInput("");
    setMessage("");
    track("start", "players");
  }

  function advance(next: Round) {
    setRound(next);
    if (isOver(next)) finishGame("players", { add: isSolved(next) ? 1 : 0 });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!round || !input.trim()) return;
    const guessed = findPlayers(PLAYERS, input);
    if (guessed.length === 0) {
      setMessage("목록에 없는 이름이에요. 시도 횟수는 줄지 않아요.");
      return;
    }
    const correct = isCorrect(guessed, round.answer, AS_OF);
    setMessage(correct ? "" : `${guessed[0].name} 선수는 아니에요.`);
    setInput("");
    advance(addAttempt(round, correct ? "correct" : "wrong"));
  }

  if (!round) {
    return (
      <>
        <p className="text-text-muted">
          국적, 포지션, 나이, 소속팀을 한 줄씩 열며 축구 선수의 이름을 맞혀 보세요. 기회는 {MAX_ATTEMPTS}번, 사진은 없어요.
        </p>
        <button type="button" className="btn-primary" onClick={start}>
          시작하기
        </button>
        <Source />
      </>
    );
  }

  const over = isOver(round);
  const hints = hintsFor(round.answer, AS_OF);
  const opened = openHintCount(round);
  const hintList = (
    <ul aria-label="힌트" aria-live="polite" className="card flex flex-col gap-2">
      {hints.map((hint, index) => (
        <li key={hint.label} className="flex justify-between gap-3">
          <span className="shrink-0 text-text-muted">{hint.label}</span>
          {index < opened ? (
            <span className="text-right font-bold">{hint.value}</span>
          ) : (
            <span className="text-text-muted">?</span>
          )}
        </li>
      ))}
    </ul>
  );

  if (over) {
    const solved = isSolved(round);
    return (
      <>
        <section className="card flex flex-col gap-1 text-center" aria-live="polite">
          <p className={`font-bold ${solved ? "text-success" : "text-danger"}`}>
            {solved ? `${round.attempts.length}번 만에 맞혔어요!` : "아쉬워요. 정답은"}
          </p>
          <p className="text-3xl font-extrabold">{round.answer.name}</p>
          <p className="text-xl" aria-label={`시도 ${round.attempts.length}번`}>
            {emojiRow(round.attempts)}
          </p>
        </section>
        {hintList}
        <Source />
        <button type="button" className="btn-primary" onClick={start}>
          다른 선수 맞히기
        </button>
        <ShareActions
          card={{
            eyebrow: "선수 이름 맞추기",
            title: solved ? `${round.attempts.length}번 만에 성공` : "이번엔 실패",
            score: emojiRow(round.attempts),
            description: "힌트만 보고 축구 선수를 맞혀 보세요.",
          }}
          shareUrl="/players"
          shareText="힌트만 보고 축구 선수를 맞혀 보세요."
          resultText={resultText(round)}
          fileName="ddanjit-players"
          slug="players"
        />
        <AdSlot />
      </>
    );
  }

  return (
    <>
      <p className="text-sm text-text-muted">
        남은 기회 {MAX_ATTEMPTS - round.attempts.length}번 {emojiRow(round.attempts)}
      </p>
      {hintList}
      <form onSubmit={submit} className="flex gap-2">
        <input
          className="field"
          aria-label="선수 이름"
          placeholder="선수 이름"
          list="player-names"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
        />
        <datalist id="player-names">
          {NAMES.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <button type="submit" className="btn-primary w-24 shrink-0">
          확인
        </button>
      </form>
      <p className="min-h-6 text-sm text-danger" aria-live="polite">
        {message}
      </p>
      <button
        type="button"
        className="btn-secondary"
        onClick={() => {
          setMessage("");
          advance(addAttempt(round, "skip"));
        }}
      >
        {round.attempts.length === MAX_ATTEMPTS - 1 ? "정답 보기" : "힌트 하나 더 (기회 1번 사용)"}
      </button>
      <Source />
    </>
  );
}
