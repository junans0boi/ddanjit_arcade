"use client";

import { useEffect, useState } from "react";
import { GameShell } from "@/components/GameShell";
import { finishGame } from "@/components/attendance/attendance";
import { track } from "@/lib/analytics/track";
import { usePaused } from "@/lib/pause";
import {
  type DayOverride,
  type Earnings,
  earningsAt,
  formatDuration,
  formatWon,
  localDate,
  MASK,
  MASKED_WON,
  parseHidden,
  parseSaved,
  type SalaryInput,
} from "@/lib/salary/earnings";
import { DEFAULT_CHOICE, parseChoice } from "@/lib/salary/items";
import { farewellOf } from "@/lib/salary/message";
import { removeStored, useStored } from "@/lib/storage";
import { Items } from "./Items";
import { OfficeDay } from "./OfficeDay";
import { RollingWon } from "./RollingWon";
import { Settings } from "./Settings";
import { SharePanel } from "./SharePanel";

const INPUT_KEY = "ddanjit:salary";
const ITEM_KEY = "ddanjit:salary-item";
const TODAY_KEY = "ddanjit:salary-today";
const HIDE_KEY = "ddanjit:salary-hide";

function parseOverride(data: unknown): DayOverride | null {
  if (typeof data !== "object" || data === null) return null;
  const { date, work } = data as Partial<DayOverride>;
  return typeof date === "string" && typeof work === "boolean" ? { date, work } : null;
}

/** 0.1초마다 새로 읽는 기기 시각. 보이지 않는 동안은 쉰다. */
function useNow(paused: boolean): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setNow(new Date()), 100);
    return () => window.clearInterval(timer);
  }, [paused]);
  return now;
}

const LABEL = {
  off: "오늘은 쉬는 날",
  before: "출근 전",
  working: "오늘 지금까지 번 돈",
  done: "오늘 번 돈",
};

function Clock({ input, onEdit }: { input: SalaryInput; onEdit: () => void }) {
  const paused = usePaused();
  const now = useNow(paused);
  const [override, setOverride] = useStored<DayOverride | null>(TODAY_KEY, parseOverride, null);
  const [choice, setChoice] = useStored(ITEM_KEY, parseChoice, DEFAULT_CHOICE);
  const [hidden, setHidden] = useStored(HIDE_KEY, parseHidden, false);
  const [shared, setShared] = useState<Earnings | null>(null);

  const today = localDate(now);
  const earnings = earningsAt(input, now, override);
  const { phase, earned, daily, perSecond, progress, secondsLeft, fromYesterday, onBreak, breakLeft } = earnings;
  const working = phase === "working";
  /** 금액이 오르는 중 */
  const earning = working && !onBreak;

  const aside = (
    <section aria-labelledby="salary-detail" className="flex flex-col gap-3">
      <h2 id="salary-detail" className="font-display text-xl">
        내 시계
      </h2>
      <dl className="[&>div]:flex [&>div]:min-h-11 [&>div]:items-center [&>div]:justify-between [&>div]:border-b [&>div]:border-line">
        <div>
          <dt className="text-muted">하루 몫</dt>
          <dd>{hidden ? MASKED_WON : formatWon(daily)}</dd>
        </div>
        <div>
          <dt className="text-muted">1초에</dt>
          <dd>{hidden ? MASK : perSecond.toFixed(2)}원</dd>
        </div>
        <div>
          <dt className="text-muted">근무 시간</dt>
          <dd>
            {input.start}~{input.end}
          </dd>
        </div>
        <div>
          <dt className="text-muted">점심</dt>
          <dd>{input.lunch ? `${input.lunch}부터 1시간 빼요` : "빼지 않아요"}</dd>
        </div>
      </dl>
      <div className="grid grid-cols-2 gap-2.5">
        {!fromYesterday && phase !== "done" && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setOverride({ date: today, work: phase === "off" })}
          >
            {phase === "off" ? "오늘은 일해요" : "오늘은 쉬어요"}
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onEdit}>
          입력값 바꾸기
        </button>
      </div>
      <p className="text-sm text-muted">
        재미로 보는 참고용 계산이에요. 세금, 4대 보험, 수당은 따로 셈하지 않아요.
        {!input.lunch && " 점심시간은 “입력값 바꾸기”에서 뺄 수 있어요."}
      </p>
    </section>
  );

  return (
    <GameShell title="월급 시계" rulesHref="/salary/rules" tone="day" aside={aside}>
      <OfficeDay now={now} phase={phase} progress={progress} moving={earning && !paused} />

      <div className="flex flex-col items-center gap-2 text-center">
        <p className="flex items-center gap-2 text-muted">
          {onBreak ? "점심시간" : LABEL[phase]}
          <button
            type="button"
            onClick={() => setHidden(!hidden)}
            className="-my-2.5 min-h-11 cursor-pointer text-sm underline underline-offset-4"
          >
            {hidden ? "금액 보기" : "금액 가리기"}
          </button>
        </p>
        <RollingWon value={earned} live={earning} hidden={hidden} />
        {onBreak && <p className="text-sm text-muted">금액도 밥 먹으러 갔어요. {formatDuration(breakLeft)} 뒤에 다시 올라요.</p>}
      </div>

      {(working || phase === "done") && <Items earned={earned} choice={choice} hidden={hidden} onChange={setChoice} />}

      <div className="border-t border-line pt-3 text-center">
        {working || phase === "before" ? (
          <>
            <p className="text-muted">{working ? "퇴근까지" : "출근까지"}</p>
            <p role="timer" className="font-display text-3xl leading-tight tabular-nums">
              {formatDuration(secondsLeft)}
            </p>
            {phase === "before" && <p className="mt-1">아직은 온전히 내 시간이에요.</p>}
          </>
        ) : (
          <p className="font-display text-xl">
            {phase === "done" ? farewellOf(today) : "시계도 같이 쉬어요. 숫자는 다음 출근 때 움직여요."}
          </p>
        )}
      </div>

      {shared ? (
        <SharePanel earnings={shared} hidden={hidden} onClose={() => setShared(null)} />
      ) : (
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setShared(earnings);
            finishGame("salary");
          }}
        >
          {phase === "done" ? "퇴근 자랑하기" : "지금 상황 공유하기"}
        </button>
      )}
    </GameShell>
  );
}

export function SalaryClock() {
  const [input, setInput, ready] = useStored<SalaryInput | null>(INPUT_KEY, parseSaved, null);
  const [hidden, setHidden] = useStored(HIDE_KEY, parseHidden, false);
  const [editing, setEditing] = useState(false);

  if (ready && input && !editing) return <Clock input={input} onEdit={() => setEditing(true)} />;

  return (
    <GameShell title="월급 시계" rulesHref="/salary/rules" tone="day">
      {ready && (
        <Settings
          initial={input}
          hidden={hidden}
          onToggleHidden={() => setHidden(!hidden)}
          onSave={(next) => {
            // 값을 고칠 때는 다시 세지 않는다.
            if (!input) track("start", "salary");
            setInput(next);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
          onErase={() => {
            [INPUT_KEY, ITEM_KEY, TODAY_KEY, HIDE_KEY].forEach(removeStored);
            setEditing(false);
          }}
        />
      )}
    </GameShell>
  );
}
