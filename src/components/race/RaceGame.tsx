"use client";

import { useState } from "react";
import { finishGame } from "@/components/attendance/attendance";
import { GameShell } from "@/components/GameShell";
import { track } from "@/lib/analytics/track";
import { CROWD_FROM, EMPTY_SETUP, type LastRace, parseSetup, rememberRoster, SETUP_KEY } from "@/lib/race/roster";
import { drawTicket, raceOf, whenText } from "@/lib/race/ticket";
import { useStored } from "@/lib/storage";
import { LOOKS } from "./paint/runner";
import { QuietReveal } from "./QuietReveal";
import type { Race } from "./race";
import { RaceStage } from "./RaceStage";
import { ResultScreen } from "./ResultScreen";
import { SetupScreen } from "./SetupScreen";

type Phase =
  | { at: "setup" }
  /** replay: 다시 보기일 때, 그 경주를 달린 때를 적은 말 */
  | { at: "race"; race: Race; quiet: boolean; replay: string | null }
  | { at: "result"; race: Race; replay: string | null };

export function RaceGame() {
  const [setup, setSetup] = useStored(SETUP_KEY, parseSetup, EMPTY_SETUP);
  const [phase, setPhase] = useState<Phase>({ at: "setup" });
  const [ranks, setRanks] = useState<number[]>([]);

  function run(race: Race, replay: string | null) {
    setRanks(race.names.map((_, i) => i));
    setPhase({
      at: "race",
      race,
      replay,
      quiet: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    window.scrollTo(0, 0);
  }

  /** 새 경주. 순위를 먼저 뽑고, 경기는 그 순위로 끝나게 만든다. */
  function start(names: string[]) {
    track("start", "race");
    const ticket = drawTicket(names.length, setup.mode, Date.now());
    setSetup({ ...setup, recents: rememberRoster(setup.recents, names), last: { names, ticket } });
    run({ names, ticket, plan: raceOf(ticket) }, null);
  }

  /** 다시 보기. 아무것도 새로 뽑지 않고, 표에 적힌 경주를 그대로 다시 만든다. */
  function replay({ names, ticket }: LastRace, plan = raceOf(ticket)) {
    run({ names, ticket, plan }, whenText(ticket.at, Date.now()));
  }

  function end(race: Race, replay: string | null) {
    // 다시 본 것은 한 판으로 세지 않는다.
    if (!replay) finishGame("race");
    setPhase({ at: "result", race, replay });
    window.scrollTo(0, 0);
  }

  return (
    <GameShell
      title="퇴근 레이스"
      rulesHref="/race/rules"
      tone="night"
      guardExit={phase.at === "race" && !phase.replay}
      aside={<Aside phase={phase} ranks={ranks} />}
    >
      {phase.at === "setup" && <SetupScreen setup={setup} onChange={setSetup} onStart={start} onReplay={replay} />}
      {phase.at === "race" &&
        (phase.quiet ? (
          <QuietReveal race={phase.race} replay={phase.replay} onEnd={() => end(phase.race, phase.replay)} />
        ) : (
          <RaceStage
            race={phase.race}
            replay={phase.replay}
            onRanks={setRanks}
            onEnd={() => end(phase.race, phase.replay)}
          />
        ))}
      {phase.at === "result" && (
        <ResultScreen
          race={phase.race}
          replay={phase.replay}
          onAgain={() => start(phase.race.names)}
          onReplay={() => replay(phase.race, phase.race.plan)}
          onEdit={() => setPhase({ at: "setup" })}
        />
      )}
    </GameShell>
  );
}

function Aside({ phase, ranks }: { phase: Phase; ranks: number[] }) {
  if (phase.at === "race" && !phase.quiet) {
    const crowd = ranks.length >= CROWD_FROM;
    // PC에만 자리가 있다. 폰에서는 경기 화면이 다 차지한다.
    return (
      <section className="max-lg:hidden">
        <h2 className="font-display text-xl">지금 순위</h2>
        <ol className={`mt-2 ${crowd ? "grid grid-cols-2 gap-x-4" : ""}`}>
          {ranks.map((runner, rank) => (
            <li
              key={runner}
              className={`flex min-w-0 items-center border-b-2 border-line ${crowd ? "gap-1.5 py-0.5 text-sm" : "gap-3 py-2"}`}
            >
              <span className={`shrink-0 font-display ${crowd ? "w-9" : "w-10 text-lg"}`}>{rank + 1}등</span>
              <span
                className="truncate rounded-md px-2 font-bold"
                style={{ background: LOOKS[runner].suit, color: LOOKS[runner].text }}
              >
                {phase.race.names[runner]}
              </span>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return (
    <div className="text-sm text-muted">
      <p className="font-bold text-fg">결과는 똑같은 확률로 정해요.</p>
      <p>출발할 때 순위를 먼저 뽑고, 달리기는 그 순위로 끝나요.</p>
      <p>다시 보기는 방금 그 경주를 그대로 틀어요. 새로 뽑지 않아요.</p>
      <p>이름은 이 브라우저에만 남아요.</p>
    </div>
  );
}
