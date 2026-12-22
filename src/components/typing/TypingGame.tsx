"use client";

import { useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { GameShell } from "@/components/GameShell";
import { challengeFrom, type Rank, rankOf } from "@/lib/typing/rank";
import { judge } from "@/lib/typing/score";
import { RankLadder } from "./RankLadder";
import { Result, type RoundResult } from "./Result";
import { Round } from "./Round";

const never = () => () => {};

export function TypingGame() {
  // 문장은 무작위라 서버에서 그리지 않는다.
  const search = useSyncExternalStore<string | null>(
    never,
    () => window.location.search,
    () => null,
  );
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<RoundResult | null>(null);

  const challenge = search === null ? null : challengeFrom(search);
  const current: Rank | null = result && judge(result.score) === "ok" ? rankOf(result.score) : null;

  function restart() {
    // 누른 동작 안에서 새 입력칸에 초점이 가야 휴대폰 자판이 열린다.
    flushSync(() => {
      setResult(null);
      setRound(round + 1);
    });
  }

  return (
    <GameShell title="타자" rulesHref="/typing/rules" tone="night" aside={<RankLadder current={current} />}>
      {search === null ? (
        <p className="grid min-h-96 place-items-center text-muted">문장 고르는 중…</p>
      ) : result ? (
        <Result {...result} challenge={challenge} onRestart={restart} />
      ) : (
        <Round key={round} challenge={challenge} onFinish={setResult} />
      )}
    </GameShell>
  );
}

