"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { GameShell } from "@/components/GameShell";
import { CardScreen } from "@/components/liar/CardScreen";
import { DiscussScreen } from "@/components/liar/DiscussScreen";
import { RevealScreen } from "@/components/liar/RevealScreen";
import { SetupScreen } from "@/components/liar/SetupScreen";
import { finishGame } from "@/components/quest/questStore";
import { CATEGORIES } from "@/content/liar/words";
import { track } from "@/lib/analytics/track";
import { deal, playerNames, type Round, type Settings } from "@/lib/liar/game";
import { parseSettings, SETTINGS_KEY } from "@/lib/liar/settings";

type Phase = "setup" | "cards" | "discuss" | "reveal";

interface Game {
  /** 판 번호. 화면 상태를 판마다 새로 만들 때 쓴다. */
  number: number;
  round: Round;
  /** 이번 방문에 나온 낱말. 다음 판에서 피한다. */
  used: ReadonlySet<string>;
}

const TITLE = "라이어게임";
const RULES = "/liar/rules";

function loadSettings(): Settings {
  try {
    return parseSettings(localStorage.getItem(SETTINGS_KEY));
  } catch {
    return parseSettings(null);
  }
}

function Play() {
  const [settings, setSettings] = useState(loadSettings);
  const [phase, setPhase] = useState<Phase>("setup");
  const [game, setGame] = useState<Game | null>(null);
  const names = playerNames(settings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // 저장이 막혀 있어도 게임은 된다.
    }
  }, [settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  function start() {
    const round = deal(settings, CATEGORIES, Math.random, game?.used);
    const used = new Set(game?.used);
    used.add(round.word);
    if (round.foolWord !== null) used.add(round.foolWord);
    setGame({ number: (game?.number ?? 0) + 1, round, used });
    setPhase("cards");
    track("start", "liar");
  }

  const playing = phase === "cards" || phase === "discuss";

  return (
    // 진행 중에는 설명 페이지로 나가 판이 사라지지 않게 링크를 숨긴다.
    <GameShell title={TITLE} rulesHref={phase === "setup" ? RULES : undefined}>
      {phase === "setup" && <SetupScreen settings={settings} onChange={setSettings} onStart={start} />}
      {game && phase === "cards" && (
        <CardScreen key={game.number} names={names} round={game.round} onDone={() => setPhase("discuss")} />
      )}
      {game && phase === "discuss" && (
        <DiscussScreen
          minutes={settings.minutes}
          categoryLabel={game.round.categoryLabel}
          onDone={() => setPhase("reveal")}
        />
      )}
      {game && phase === "reveal" && (
        <RevealScreen
          key={game.number}
          names={names}
          round={game.round}
          reversal={settings.reversal}
          onComplete={() => finishGame("liar")}
          onAgain={start}
          onSetup={() => setPhase("setup")}
        />
      )}
      {playing && (
        <button
          type="button"
          className="mt-6 min-h-11 text-sm text-text-muted underline"
          onClick={() => window.confirm("이번 판을 그만둘까요?") && setPhase("setup")}
        >
          그만두고 설정으로
        </button>
      )}
    </GameShell>
  );
}

const subscribe = () => () => {};

/** 저장한 설정을 읽어야 해서 화면은 브라우저에서만 그린다. */
export function LiarGame() {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (inBrowser) return <Play />;
  return (
    <GameShell title={TITLE} rulesHref={RULES}>
      <p className="text-text-muted">폰 하나를 돌려 가며 제시어를 확인하고, 말로 라이어를 찾는 게임이에요.</p>
    </GameShell>
  );
}
