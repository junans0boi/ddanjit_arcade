"use client";

import { useEffect, useState } from "react";
import { finishGame } from "@/components/attendance/attendance";
import { GameShell } from "@/components/GameShell";
import { CardScreen } from "@/components/liar/CardScreen";
import { DiscussScreen } from "@/components/liar/DiscussScreen";
import { HowTo, Questions } from "@/components/liar/Guide";
import { ResultScreen } from "@/components/liar/ResultScreen";
import { SetupScreen } from "@/components/liar/SetupScreen";
import { useWakeLock } from "@/components/liar/useWakeLock";
import { VoteScreen } from "@/components/liar/VoteScreen";
import { Modal } from "@/components/Modal";
import { CATEGORIES } from "@/content/liar/words";
import { track } from "@/lib/analytics/track";
import { deal, playerNames, remember, type Round, type Winner } from "@/lib/liar/game";
import { EMPTY_SAVED, parseSaved, SAVED_KEY } from "@/lib/liar/settings";
import { useStored } from "@/lib/storage";

type Phase = "setup" | "cards" | "discuss" | "vote" | "result";

interface Outcome {
  accused: number[];
  winner: Winner;
}

export function LiarGame() {
  const [saved, setSaved] = useStored(SAVED_KEY, parseSaved, EMPTY_SAVED);
  const [phase, setPhase] = useState<Phase>("setup");
  /** number는 판 번호. 화면 상태를 판마다 새로 만들 때 쓴다. */
  const [game, setGame] = useState<{ number: number; round: Round } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [quitting, setQuitting] = useState(false);

  const { settings } = saved;
  const names = playerNames(settings);
  const playing = phase === "cards" || phase === "discuss" || phase === "vote";
  useWakeLock(playing);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  function start() {
    const round = deal(settings, CATEGORIES, Math.random, saved.recent);
    setSaved({ settings, recent: remember(saved.recent, round) });
    setGame({ number: (game?.number ?? 0) + 1, round });
    setOutcome(null);
    setPhase("cards");
    track("start", "liar");
  }

  function finish(accused: number[], winner: Winner) {
    setOutcome({ accused, winner });
    setPhase("result");
    finishGame("liar");
  }

  function quit() {
    setQuitting(false);
    setPhase("setup");
  }

  return (
    <GameShell
      title="라이어게임"
      rulesHref="/liar/rules"
      tone="night"
      guardExit={playing}
      // 폰을 넘기는 동안 모바일에서는 카드와 버튼만 보인다.
      aside={
        phase === "discuss" ? (
          <Questions />
        ) : (
          <div className={phase === "setup" ? "" : "max-lg:hidden"}>
            <HowTo />
          </div>
        )
      }
    >
      {phase === "setup" && (
        <SetupScreen
          settings={settings}
          onChange={(next) => setSaved({ ...saved, settings: next })}
          onStart={start}
        />
      )}
      {game && phase === "cards" && (
        <CardScreen key={game.number} names={names} round={game.round} onDone={() => setPhase("discuss")} />
      )}
      {/* 실수로 넘어갔다 돌아와도 토론 시간이 이어지도록 지목하는 동안에는 숨기기만 한다. */}
      {game && (phase === "discuss" || phase === "vote") && (
        <div hidden={phase === "vote"}>
          <DiscussScreen names={names} round={game.round} minutes={settings.minutes} onDone={() => setPhase("vote")} />
        </div>
      )}
      {game && phase === "vote" && (
        <VoteScreen
          names={names}
          round={game.round}
          reversal={settings.reversal}
          onBack={() => setPhase("discuss")}
          onFinish={finish}
        />
      )}
      {game && outcome && phase === "result" && (
        <ResultScreen
          names={names}
          round={game.round}
          accused={outcome.accused}
          winner={outcome.winner}
          onAgain={start}
          onSetup={() => setPhase("setup")}
        />
      )}

      {playing && (
        <button
          type="button"
          className="min-h-11 self-center px-4 text-muted underline"
          onClick={() => setQuitting(true)}
        >
          처음부터 다시
        </button>
      )}
      <Modal open={quitting} onClose={() => setQuitting(false)} label="그만두기 확인">
        <p className="font-display text-xl">이번 판을 그만둘까요?</p>
        <p className="mt-1 text-muted">인원 고르는 화면으로 돌아가요.</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button type="button" className="btn-secondary min-h-14" onClick={quit}>
            그만두기
          </button>
          <button type="button" className="btn-primary" onClick={() => setQuitting(false)} data-autofocus>
            계속하기
          </button>
        </div>
      </Modal>
    </GameShell>
  );
}
