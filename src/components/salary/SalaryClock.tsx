"use client";

import { useEffect, useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { ShareActions } from "@/components/ShareActions";
import { finishGame } from "@/components/quest/questStore";
import { useStoredValue } from "@/components/salary/useStoredValue";
import { track } from "@/lib/analytics/track";
import {
  earningsAt,
  formatWon,
  parseSaved,
  type SalaryInput,
  secondsOfDay,
  validate,
} from "@/lib/salary/earnings";

const STORAGE_KEY = "ddanjit.salary.v1";

const PHASE_TEXT = { before: "아직 출근 전", working: "근무 중", done: "오늘 근무 끝" };

/**
 * 입력칸에 name을 주지 않고 <form>도 쓰지 않는다.
 * 스크립트가 늦게 붙어도 브라우저가 값을 주소에 실어 보내는 일이 없게 하기 위해서다.
 */
function Settings({ initial, onSave }: { initial: SalaryInput | null; onSave: (input: SalaryInput) => void }) {
  const [monthly, setMonthly] = useState(initial ? String(initial.monthly) : "");
  const [start, setStart] = useState(initial?.start ?? "09:00");
  const [end, setEnd] = useState(initial?.end ?? "18:00");
  const [workDays, setWorkDays] = useState(initial ? String(initial.workDays) : "21");
  const [error, setError] = useState("");

  function submit() {
    const input = { monthly: Number(monthly), start, end, workDays: Number(workDays) };
    const problem = validate(input);
    if (problem) setError(problem);
    else onSave(input);
  }

  const onEnter = (event: React.KeyboardEvent) => event.key === "Enter" && submit();

  return (
    <div className="card flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-bold">
        월급 (원)
        <input
          className="field"
          inputMode="numeric"
          autoComplete="off"
          placeholder="예: 3000000"
          value={monthly ? Number(monthly).toLocaleString("ko-KR") : ""}
          onChange={(event) => setMonthly(event.target.value.replace(/\D/g, "").slice(0, 11))}
          onKeyDown={onEnter}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex min-w-0 flex-col gap-1 text-sm font-bold">
          출근
          <input className="field" type="time" value={start} onChange={(event) => setStart(event.target.value)} />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm font-bold">
          퇴근
          <input className="field" type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm font-bold">
        한 달 근무일
        <input
          className="field"
          inputMode="numeric"
          autoComplete="off"
          value={workDays}
          onChange={(event) => setWorkDays(event.target.value.replace(/\D/g, "").slice(0, 2))}
          onKeyDown={onEnter}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button type="button" className="btn-primary" onClick={submit}>
        시계 시작
      </button>
      <p className="text-sm text-text-muted">입력한 값은 이 브라우저에만 저장하고 서버로 보내지 않습니다.</p>
    </div>
  );
}

function Clock({ input, onEdit, onCard }: { input: SalaryInput; onEdit: () => void; onCard: (earned: number) => void }) {
  const [now, setNow] = useState(() => secondsOfDay(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => setNow(secondsOfDay(new Date())), 200);
    return () => window.clearInterval(timer);
  }, []);

  const { phase, earned, daily, perSecond, progress } = earningsAt(input, now);

  return (
    <>
      <div className="card flex flex-col items-center gap-3 py-8 text-center">
        <p className="text-sm text-text-muted">{PHASE_TEXT[phase]}</p>
        <p className="text-sm font-bold">오늘 지금까지</p>
        <p className="text-5xl font-extrabold tabular-nums">{formatWon(earned)}</p>
        <progress className="h-2 w-full accent-accent" value={progress} max={1} aria-label="근무 진행률" />
        <p className="text-sm text-text-muted">
          하루 {formatWon(daily)} · 근무 중 1초에 약 ₩{perSecond.toFixed(2)}
        </p>
      </div>
      <button type="button" className="btn-primary" onClick={() => onCard(earned)}>
        지금 금액으로 카드 만들기
      </button>
      <button type="button" className="btn-secondary" onClick={onEdit}>
        입력값 바꾸기
      </button>
    </>
  );
}

export function SalaryClock() {
  const [raw, store] = useStoredValue(STORAGE_KEY);
  const [editing, setEditing] = useState(false);
  const [snapshot, setSnapshot] = useState<number | null>(null);

  if (raw === null) return <p className="text-text-muted">불러오는 중…</p>;
  const input = parseSaved(raw);

  let screen: React.ReactNode;
  if (!input || editing) {
    screen = (
      <>
        <Settings
          initial={input}
          onSave={(next) => {
            store(JSON.stringify(next));
            setEditing(false);
            // 값을 고칠 때는 다시 세지 않는다.
            if (!input) track("start", "salary");
          }}
        />
        {input && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              store("");
              setEditing(false);
            }}
          >
            저장한 값 지우기
          </button>
        )}
      </>
    );
  } else if (snapshot !== null) {
    const amount = formatWon(snapshot);
    screen = (
      <>
        <div className="card py-8 text-center">
          <p className="text-sm text-text-muted">오늘 지금까지</p>
          <p className="text-4xl font-extrabold tabular-nums">{amount}</p>
        </div>
        <ShareActions
          card={{ eyebrow: "월급 시계", emoji: "⏱️", title: amount, score: "오늘 지금까지 번 돈", description: "참고용 계산입니다." }}
          shareUrl="/salary"
          shareText="오늘 번 돈을 초 단위로 보는 월급 시계"
          fileName="salary-clock"
          slug="salary"
        />
        <button type="button" className="btn-secondary" onClick={() => setSnapshot(null)}>
          시계로 돌아가기
        </button>
        <AdSlot />
      </>
    );
  } else {
    screen = (
      <Clock
        input={input}
        onEdit={() => setEditing(true)}
        onCard={(earned) => {
          setSnapshot(earned);
          finishGame("salary");
        }}
      />
    );
  }

  return (
    <>
      {screen}
      <p className="text-sm text-text-muted">
        참고용 계산입니다. 세금·4대 보험·수당·점심시간은 반영하지 않으며 법적·세무적 판단을 대신하지 않습니다.
      </p>
    </>
  );
}
