"use client";

import { useEffect, useState } from "react";
import { cardHint } from "@/components/liar/CardScreen";
import { Heading } from "@/components/liar/Heading";
import { HoldToReveal } from "@/components/liar/HoldToReveal";
import { Modal } from "@/components/Modal";
import { cardFor, type Round } from "@/lib/liar/game";
import { type Countdown, formatRemaining, remaining, run, stop } from "@/lib/liar/timer";
import { isPaused, subscribePause } from "@/lib/pause";

/** 토론 타이머. 소리는 내지 않는다. 보스 화면이 뜨거나 탭이 숨으면 함께 멈춘다. 광고를 두지 않는다. */
export function DiscussScreen({
  names,
  round,
  minutes,
  onDone,
}: {
  names: string[];
  round: Round;
  minutes: number;
  onDone: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [clock, setClock] = useState<Countdown>(() => ({
    left: minutes * 60_000,
    since: isPaused() ? null : Date.now(),
  }));
  /** 버튼으로 멈췄는가. 보스 화면에서 돌아와도 풀리지 않는다. */
  const [held, setHeld] = useState(false);
  const [peeking, setPeeking] = useState(false);

  const left = remaining(clock, now);
  const over = left === 0;
  const ticking = clock.since !== null && !over;

  function setRunning(running: boolean) {
    const at = Date.now();
    setNow(at);
    setClock((current) => (running ? run(current, at) : stop(current, at)));
  }

  useEffect(() => subscribePause((paused) => setRunning(!paused && !held)), [held]);

  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [ticking]);

  function toggle() {
    setHeld(!held);
    setRunning(held);
  }

  return (
    <section className="flex flex-col gap-5 text-center">
      <p className="text-muted">카테고리: {round.categoryLabel}</p>
      <div
        className={`flex flex-col items-center gap-2 rounded-2xl px-4 py-8 ${over ? "bg-fg text-bg" : "bg-surface"}`}
      >
        <p role="timer" aria-label="남은 시간" className="font-display text-8xl leading-none tabular-nums">
          {formatRemaining(left)}
        </p>
        <p aria-live="polite" className="font-display text-xl">
          {over ? "시간 끝!" : held ? "잠깐 멈췄어요" : "폰은 가운데 놓아요"}
        </p>
      </div>

      <div>
        <Heading className="text-3xl">{over ? "하나, 둘, 셋!" : `${names[round.first]}부터 한 마디씩`}</Heading>
        <p className="mt-2">
          {over ? (
            "라이어 같은 사람을 동시에 가리켜요."
          ) : (
            <>
              돌아가며 제시어를 설명해요. 다 말했으면
              <br />
              하나, 둘, 셋에 라이어를 동시에 가리켜요.
            </>
          )}
        </p>
      </div>

      <button type="button" className="btn-primary" onClick={onDone}>
        다 가리켰어요
      </button>
      <div className="grid grid-cols-2 gap-2.5">
        <button type="button" className="btn-secondary" disabled={over} onClick={toggle}>
          {held ? "이어 가기" : "시간 멈추기"}
        </button>
        <button type="button" className="btn-secondary" onClick={() => setPeeking(true)}>
          내 카드 다시 보기
        </button>
      </div>

      <Modal open={peeking} onClose={() => setPeeking(false)} label="내 카드 다시 보기">
        <Peek names={names} round={round} onClose={() => setPeeking(false)} />
      </Modal>
    </section>
  );
}

function Peek({ names, round, onClose }: { names: string[]; round: Round; onClose: () => void }) {
  const [player, setPlayer] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-display text-2xl">{player === null ? "누구 카드를 볼까요?" : `${names[player]}만 보세요`}</h2>
      {player === null ? (
        <ul className="grid grid-cols-2 gap-2.5">
          {names.map((name, i) => (
            <li key={name}>
              <button type="button" className="btn-secondary" onClick={() => setPlayer(i)}>
                {name}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <HoldToReveal card={cardFor(round, player)} hint={cardHint(round)} />
      )}
      <button type="button" className="btn-secondary" onClick={onClose}>
        닫기
      </button>
    </div>
  );
}
