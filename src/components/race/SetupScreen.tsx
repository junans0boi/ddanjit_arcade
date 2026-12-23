"use client";

import { useSyncExternalStore } from "react";
import {
  CROWD_FROM,
  type LastRace,
  MAX_RUNNERS,
  numbered,
  parseRoster,
  type PickMode,
  type Setup,
} from "@/lib/race/roster";
import { whenText } from "@/lib/race/ticket";
import { LOOKS } from "./paint/runner";
import { Portrait } from "./Portrait";

const MODES: { mode: PickMode; label: string }[] = [
  { mode: "last", label: "꼴찌 뽑기" },
  { mode: "first", label: "1등 뽑기" },
];
const COUNTS = [4, 8, 12, 20, 30];

export function SetupScreen({
  setup,
  onChange,
  onStart,
  onReplay,
}: {
  setup: Setup;
  onChange: (setup: Setup) => void;
  onStart: (names: string[]) => void;
  onReplay: (last: LastRace) => void;
}) {
  const { names, cut, renamed, error } = parseRoster(setup.text);
  const empty = names.length === 0;
  const crowd = names.length >= CROWD_FROM;
  const lines = setup.text.split("\n").length;
  const notes = [
    cut && "긴 이름은 여덟 글자로 줄였어요.",
    renamed && "같은 이름은 뒤에 숫자를 붙였어요.",
  ].filter(Boolean);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!error) onStart(names);
      }}
    >
      <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="누구를 뽑을까요">
        {MODES.map(({ mode, label }) => (
          <button
            key={mode}
            type="button"
            aria-pressed={setup.mode === mode}
            className={`btn-secondary ${setup.mode === mode ? "!border-white !bg-white !text-ink" : ""}`}
            onClick={() => onChange({ ...setup, mode })}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="race-names" className="font-display text-lg">
            달릴 사람
          </label>
          <span className="font-display text-lg" aria-live="polite">
            {names.length}
            <span className="text-muted">/{MAX_RUNNERS}명</span>
          </span>
        </div>
        <textarea
          id="race-names"
          // 명단이 길면 칸도 따라 길어진다. 그 뒤로는 칸 안에서 넘긴다.
          rows={Math.max(4, Math.min(8, lines))}
          className="field mt-1.5 block resize-none leading-7"
          placeholder={"한 줄에 한 명, 쉼표도 돼요\n민수\n지현, 도윤"}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-describedby="race-note"
          value={setup.text}
          onChange={(event) => onChange({ ...setup, text: event.target.value })}
        />
        <p id="race-note" role="status" className={`mt-1.5 min-h-6 text-sm ${error && !empty ? "text-danger-ink" : "text-muted"}`}>
          {empty ? "이름 쓰기 귀찮으면 번호로 채우세요." : (error ?? notes.join(" "))}
        </p>
        {empty && (
          <div className="mt-1.5 grid grid-cols-5 gap-2">
            {COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                className="btn-secondary !px-1"
                onClick={() => onChange({ ...setup, text: numbered(count) })}
              >
                {count}명
              </button>
            ))}
          </div>
        )}
      </div>

      {!empty && (
        <ul
          aria-label="출발선"
          className={`grid gap-x-1 ${crowd ? "grid-cols-5 gap-y-1.5 sm:grid-cols-8" : "grid-cols-4 gap-y-2 sm:grid-cols-6"}`}
        >
          {names.slice(0, MAX_RUNNERS).map((name, i) => (
            <li key={i} className="flex min-w-0 flex-col items-center">
              <Portrait index={i} size={crowd ? 38 : 54} />
              <span
                className={`max-w-full rounded-md text-center leading-snug font-bold break-all ${
                  crowd ? "mt-0.5 px-1 text-[11px]" : "mt-1 px-1.5 text-[13px]"
                }`}
                style={{ background: LOOKS[i].suit, color: LOOKS[i].text }}
              >
                {name}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="sticky bottom-0 z-10 -mx-4 bg-bg px-4 py-3 shadow-[0_0_0_2px_var(--bg)]">
        <button type="submit" className="btn-primary" disabled={error !== null}>
          {empty ? "출발" : `${names.length}명 출발`}
        </button>
      </div>

      {setup.last && <LastRaceRow last={setup.last} onReplay={onReplay} />}

      {setup.recents.length > 0 && (
        <section aria-label="최근 명단">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg">최근 명단</h2>
            <button
              type="button"
              className="-mr-2 min-h-11 px-2 text-sm text-muted underline"
              onClick={() => onChange({ ...setup, recents: [], last: null })}
            >
              {setup.last ? "지난 경주까지 지우기" : "지우기"}
            </button>
          </div>
          <ul>
            {setup.recents.map((roster) => (
              <li key={roster.join("\n")} className="border-t-2 border-line">
                <button
                  type="button"
                  className="flex min-h-12 w-full items-center gap-3 text-left"
                  onClick={() => onChange({ ...setup, text: roster.join("\n") })}
                >
                  <span className="min-w-0 flex-1 truncate">{roster.join(", ")}</span>
                  <span className="shrink-0 text-muted">{roster.length}명</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </form>
  );
}

const noChange = () => () => {};

/** 마지막으로 달린 경주. 자리에 없던 사람에게 그대로 다시 보여 줄 수 있다. */
function LastRaceRow({ last, onReplay }: { last: LastRace; onReplay: (last: LastRace) => void }) {
  const { names, ticket } = last;
  const picked = ticket.mode === "last" ? ticket.order[names.length - 1] : ticket.order[0];
  // 서버에서 그린 것과 시각이 어긋나지 않게, 브라우저에서만 지금 시각을 읽는다.
  const now = useSyncExternalStore(noChange, () => Math.floor(Date.now() / 60000) * 60000, () => ticket.at);

  return (
    <section aria-label="지난 경주" className="flex items-center gap-3 rounded-xl border-2 border-line px-3 py-2">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block text-sm text-muted">지난 경주 · {whenText(ticket.at, now)}</span>
        <span className="block truncate">
          {names.length}명 중 {ticket.mode === "last" ? "꼴찌" : "1등"} <b>{names[picked]}</b>
        </span>
      </p>
      <button type="button" className="btn-secondary !w-auto shrink-0" onClick={() => onReplay(last)}>
        다시 보기
      </button>
    </section>
  );
}
