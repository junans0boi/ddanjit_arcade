"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { CopyButton } from "@/components/CopyButton";
import { LadderBoard } from "@/components/ladder/LadderBoard";
import { RouletteDraw } from "@/components/ladder/RouletteDraw";
import { finishGame } from "@/components/quest/questStore";
import { track } from "@/lib/analytics/track";
import {
  buildLadder,
  FILLER,
  fillResults,
  MAX_PLAYERS,
  MIN_PLAYERS,
  parseSetup,
  type Rungs,
  shuffle,
  trace,
} from "@/lib/ladder/ladder";

type Mode = "ladder" | "roulette";

interface Game {
  id: number;
  mode: Mode;
  names: string[];
  prizes: string[];
  /** 사다리의 도착 위치별 결과 */
  results: string[];
  rows: Rungs;
}

const STORAGE = "ladder:setup";

function makeGame(id: number, mode: Mode, names: string[], prizes: string[]): Game {
  return {
    id,
    mode,
    names,
    prizes,
    results: fillResults(prizes, names.length),
    rows: buildLadder(shuffle([...names.keys()])),
  };
}

/** 이름·결과 입력. 마지막 설정은 이 브라우저에만 저장한다. */
function SetupForm({ onStart }: { onStart: (mode: Mode, names: string[], prizes: string[]) => void }) {
  const names = useRef<HTMLTextAreaElement>(null);
  const results = useRef<HTMLTextAreaElement>(null);
  const roulette = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE) ?? "null");
      if (!saved) return;
      if (typeof saved.names === "string") names.current!.value = saved.names;
      if (typeof saved.results === "string") results.current!.value = saved.results;
      if (saved.mode === "roulette") roulette.current!.checked = true;
    } catch {
      // 저장값을 읽지 못하면 빈 화면으로 시작한다.
    }
  }, []);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const mode: Mode = roulette.current!.checked ? "roulette" : "ladder";
    const setup = parseSetup(names.current!.value, results.current!.value);
    if (!setup.ok) {
      setError(setup.error);
      return;
    }
    try {
      window.localStorage.setItem(
        STORAGE,
        JSON.stringify({ names: names.current!.value, results: results.current!.value, mode }),
      );
    } catch {
      // 저장하지 못해도 진행한다.
    }
    onStart(mode, setup.names, setup.prizes);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-bold">
        이름 ({MIN_PLAYERS}~{MAX_PLAYERS}명, 한 줄에 하나씩이나 쉼표로)
        <textarea ref={names} rows={5} placeholder={"민트\n보리\n라임"} className="field font-normal" />
      </label>
      <label className="flex flex-col gap-1 text-sm font-bold">
        결과 (남는 사람은 ‘{FILLER}’)
        <textarea ref={results} rows={3} defaultValue="커피 사기" className="field font-normal" />
      </label>
      <fieldset className="flex gap-6">
        <legend className="mb-1 text-sm font-bold">뽑는 방법</legend>
        <label className="flex min-h-11 items-center gap-2">
          <input type="radio" name="mode" defaultChecked /> 사다리
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input ref={roulette} type="radio" name="mode" /> 룰렛
        </label>
      </fieldset>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
      <button type="submit" className="btn-primary">
        시작
      </button>
    </form>
  );
}

function Play({ game, onRestart, onEdit }: { game: Game; onRestart: () => void; onEdit: () => void }) {
  const { names, prizes, results, rows } = game;
  const [opened, setOpened] = useState<number[]>([]);
  const [winners, setWinners] = useState<string[] | null>(null);

  const finishRoulette = useCallback((picked: string[]) => {
    setWinners(picked);
    finishGame("ladder");
  }, []);

  function open(indexes: number[]) {
    const next = [...new Set([...opened, ...indexes])];
    setOpened(next);
    if (next.length === names.length && opened.length < names.length) finishGame("ladder");
  }

  const done = game.mode === "ladder" ? opened.length === names.length : winners !== null;
  let pairs: [string, string][] = [];
  if (game.mode === "ladder") {
    pairs = [...opened].sort((a, b) => a - b).map((i) => [names[i], results[trace(rows, i)[rows.length]]]);
  } else if (winners) {
    pairs = [
      ...winners.map((name, i): [string, string] => [name, prizes[i]]),
      ...names.filter((name) => !winners.includes(name)).map((name): [string, string] => [name, FILLER]),
    ];
  }

  return (
    <div className="flex flex-col gap-4">
      {game.mode === "ladder" ? (
        <>
          <p className="text-sm text-text-muted">이름을 누르면 길을 따라가요.</p>
          <LadderBoard names={names} results={results} rows={rows} opened={opened} onOpen={(i) => open([i])} />
          {!done && (
            <button type="button" onClick={() => open([...names.keys()])} className="btn-primary">
              모두 열기
            </button>
          )}
        </>
      ) : (
        <RouletteDraw names={names} prizes={prizes} onDone={finishRoulette} />
      )}

      {pairs.length > 0 && (
        <ul className="card flex flex-col gap-1" aria-label="결과" aria-live="polite">
          {pairs.map(([name, result]) => (
            <li key={name} className="flex justify-between gap-3">
              <span className="font-bold">{name}</span>
              <span className={result === FILLER ? "text-text-muted" : "text-right font-bold text-accent"}>
                {result}
              </span>
            </li>
          ))}
        </ul>
      )}

      {done && <CopyButton text={pairs.map(([name, result]) => `${name}: ${result}`).join("\n")} label="결과 복사" />}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onRestart} className="btn-secondary">
          다시 섞기
        </button>
        <button type="button" onClick={onEdit} className="btn-secondary">
          이름·결과 바꾸기
        </button>
      </div>
      {done && <AdSlot />}
    </div>
  );
}

export function LadderTool() {
  const [game, setGame] = useState<Game | null>(null);

  function start(id: number, mode: Mode, names: string[], prizes: string[]) {
    track("start", "ladder");
    setGame(makeGame(id, mode, names, prizes));
  }

  if (!game) return <SetupForm onStart={(...args) => start(1, ...args)} />;
  return (
    <Play
      key={game.id}
      game={game}
      onRestart={() => start(game.id + 1, game.mode, game.names, game.prizes)}
      onEdit={() => setGame(null)}
    />
  );
}
