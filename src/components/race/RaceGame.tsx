"use client";

import { useState } from "react";
import { finishGame } from "@/components/attendance/attendance";
import { GameShell } from "@/components/GameShell";
import { track } from "@/lib/analytics/track";
import { drawOrder, randomBelow } from "@/lib/race/draw";
import { planRace, seededRandom } from "@/lib/race/plan";
import { CROWD_FROM, EMPTY_SETUP, parseSetup, rememberRoster, SETUP_KEY } from "@/lib/race/roster";
import { useStored } from "@/lib/storage";
import { LOOKS } from "./paint/runner";
import { QuietReveal } from "./QuietReveal";
import type { Race } from "./race";
import { RaceStage } from "./RaceStage";
import { ResultScreen } from "./ResultScreen";
import { SetupScreen } from "./SetupScreen";

type Phase = { at: "setup" } | { at: "race"; race: Race; quiet: boolean } | { at: "result"; race: Race };

export function RaceGame() {
  const [setup, setSetup] = useStored(SETUP_KEY, parseSetup, EMPTY_SETUP);
  const [phase, setPhase] = useState<Phase>({ at: "setup" });
  const [ranks, setRanks] = useState<number[]>([]);

  function start(names: string[]) {
    track("start", "race");
    setSetup({ ...setup, recents: rememberRoster(setup.recents, names) });
    // 순위를 먼저 뽑고, 경기는 그 순위로 끝나게 만든다.
    const plan = planRace(drawOrder(names.length), setup.mode, seededRandom(randomBelow(2 ** 32)));
    setRanks(names.map((_, i) => i));
    setPhase({
      at: "race",
      race: { names, plan },
      quiet: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    window.scrollTo(0, 0);
  }

  function end(race: Race) {
    finishGame("race");
    setPhase({ at: "result", race });
    window.scrollTo(0, 0);
  }

  return (
    <GameShell
      title="퇴근 레이스"
      rulesHref="/race/rules"
      tone="night"
      guardExit={phase.at === "race"}
      aside={<Aside phase={phase} ranks={ranks} />}
    >
      {phase.at === "setup" && <SetupScreen setup={setup} onChange={setSetup} onStart={start} />}
      {phase.at === "race" &&
        (phase.quiet ? (
          <QuietReveal race={phase.race} onEnd={() => end(phase.race)} />
        ) : (
          <RaceStage race={phase.race} onRanks={setRanks} onEnd={() => end(phase.race)} />
        ))}
      {phase.at === "result" && (
        <ResultScreen
          race={phase.race}
          onAgain={() => start(phase.race.names)}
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
      <p>이름은 이 브라우저에만 남아요.</p>
    </div>
  );
}
