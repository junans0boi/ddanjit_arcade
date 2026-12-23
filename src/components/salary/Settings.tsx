"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Person } from "@/components/office";
import { DEFAULT_LUNCH, DEFAULT_OFF_DAYS, type SalaryInput, suggestWorkDays, validate } from "@/lib/salary/earnings";

/** 월요일부터 보여 준다. 값은 Date의 요일(일요일 0) */
const WEEK = [
  [1, "월"],
  [2, "화"],
  [3, "수"],
  [4, "목"],
  [5, "금"],
  [6, "토"],
  [0, "일"],
] as const;

/**
 * 입력칸에 name을 주지 않고 <form>도 쓰지 않는다.
 * 스크립트가 늦게 붙어도 브라우저가 값을 주소에 실어 보내는 일이 없게 하기 위해서다.
 */
export function Settings({
  initial,
  hidden,
  onToggleHidden,
  onSave,
  onCancel,
  onErase,
}: {
  initial: SalaryInput | null;
  /** 금액을 가리는 중이면 월급 칸의 숫자도 점으로 보인다. */
  hidden: boolean;
  onToggleHidden: () => void;
  onSave: (input: SalaryInput) => void;
  onCancel: () => void;
  onErase: () => void;
}) {
  const [monthly, setMonthly] = useState(initial ? String(initial.monthly / 10_000) : "");
  const [start, setStart] = useState(initial?.start ?? "09:00");
  const [end, setEnd] = useState(initial?.end ?? "18:00");
  const [offDays, setOffDays] = useState<number[]>(initial?.offDays ?? [...DEFAULT_OFF_DAYS]);
  const [workDays, setWorkDays] = useState(String(initial?.workDays ?? suggestWorkDays(DEFAULT_OFF_DAYS)));
  // 처음 켜는 사람은 점심을 빼고 시작한다. 이미 쓰던 사람은 저장한 대로 둔다.
  const [lunchOn, setLunchOn] = useState(initial ? initial.lunch !== null : true);
  const [lunch, setLunch] = useState(initial?.lunch ?? DEFAULT_LUNCH);
  const [error, setError] = useState("");

  function submit() {
    const input = {
      monthly: Math.round(Number(monthly) * 10_000),
      start,
      end,
      workDays: Number(workDays),
      offDays,
      lunch: lunchOn ? lunch : null,
    };
    const problem = validate(input);
    if (problem) setError(problem);
    else onSave(input);
  }

  function toggleDay(day: number) {
    const next = offDays.includes(day) ? offDays.filter((value) => value !== day) : [...offDays, day];
    setOffDays(next);
    setWorkDays(String(suggestWorkDays(next)));
  }

  const onEnter = (event: React.KeyboardEvent) => event.key === "Enter" && submit();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Person role="me" hasBag className="size-20 shrink-0" />
        <h2 className="font-display text-2xl leading-tight">
          {initial ? "입력값 바꾸기" : "지금 이 순간에도 월급은 쌓이고 있어요"}
        </h2>
      </div>
      <label className="flex flex-col gap-1 font-bold">
        월급
        <span className="flex items-center gap-2">
          <input
            className={`field min-h-14 min-w-0 flex-1 text-right font-display text-3xl font-normal ${hidden ? "[-webkit-text-security:disc]" : ""}`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="300"
            value={monthly}
            onChange={(event) => {
              const value = event.target.value.replace(/[^\d.]/g, "");
              if (/^\d{0,7}(\.\d{0,4})?$/.test(value)) setMonthly(value);
            }}
            onKeyDown={onEnter}
          />
          <span className="shrink-0 font-display text-2xl font-normal">만 원</span>
        </span>
        <span className="text-sm font-normal text-muted">통장에 들어오는 금액을 넣으면 가장 실감 나요.</span>
      </label>
      <label className="-my-2 flex min-h-11 cursor-pointer items-center gap-2.5">
        <input type="checkbox" className="size-5 shrink-0 accent-ink" checked={hidden} onChange={onToggleHidden} />
        <span className="flex flex-wrap items-baseline gap-x-2">
          금액 가리기
          <span className="text-sm text-muted">옆자리에서 숫자가 안 보여요</span>
        </span>
      </label>
      <div className="grid gap-3 min-[360px]:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1 font-bold">
          출근
          <input className="field" type="time" value={start} onChange={(event) => setStart(event.target.value)} />
        </label>
        <label className="flex min-w-0 flex-col gap-1 font-bold">
          퇴근
          <input className="field" type="time" value={end} onChange={(event) => setEnd(event.target.value)} />
        </label>
      </div>
      <label className="-my-2 flex min-h-11 cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-ink"
          checked={lunchOn}
          onChange={(event) => setLunchOn(event.target.checked)}
        />
        <span className="flex flex-wrap items-baseline gap-x-2">
          점심 1시간 빼기
          <span className="text-sm text-muted">{lunchOn ? `${lunch}부터는 금액이 쉬어요` : "점심에도 금액이 올라요"}</span>
        </span>
      </label>

      <details className="group border-y border-line">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2">
          <span className="font-bold">더 정확하게</span>
          <span className="ml-auto text-sm text-muted">쉬는 요일, 근무일, 점심 시각</span>
          <Icon name="arrow" className="size-5 rotate-90 text-muted group-open:-rotate-90" />
        </summary>
        <div className="flex flex-col gap-4 pt-1 pb-4">
          <fieldset>
            <legend className="font-bold">쉬는 요일</legend>
            <div className="mt-1 grid grid-cols-7 gap-1">
              {WEEK.map(([day, label]) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={offDays.includes(day)}
                  aria-label={`${label}요일 쉼`}
                  onClick={() => toggleDay(day)}
                  className="min-h-11 cursor-pointer rounded-lg border-2 border-line aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center justify-between gap-3 font-bold">
            한 달 근무일
            <span className="flex items-center gap-2 font-normal">
              <input
                className="field w-20 text-right"
                inputMode="numeric"
                autoComplete="off"
                value={workDays}
                onChange={(event) => setWorkDays(event.target.value.replace(/\D/g, "").slice(0, 2))}
                onKeyDown={onEnter}
              />
              일
            </span>
          </label>
          {lunchOn && (
            <label className="flex items-center justify-between gap-3 font-bold">
              점심 시작
              <input
                className="field w-36 font-normal"
                type="time"
                value={lunch}
                onChange={(event) => setLunch(event.target.value)}
              />
            </label>
          )}
        </div>
      </details>

      {error && (
        <p role="alert" className="text-danger-ink">
          {error}
        </p>
      )}
      <button type="button" className="btn-primary" onClick={submit}>
        {initial ? "저장하기" : "시계 켜기"}
      </button>
      {initial && (
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            그대로 두기
          </button>
          <button type="button" className="btn-secondary" onClick={onErase}>
            저장한 값 지우기
          </button>
        </div>
      )}
      <p className="text-sm text-muted">넣은 값은 이 브라우저에만 남아요. 서버로 보내지 않아요.</p>
    </div>
  );
}
