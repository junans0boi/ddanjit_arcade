"use client";

import { useState } from "react";
import { AdSlot } from "@/components/AdSlot";
import { caughtAll, type Round, winner, type Winner } from "@/lib/liar/game";

type Step =
  | { name: "vote" }
  /** 지목된 라이어가 말로 제시어를 맞힌다. 정답은 아직 보이지 않는다. */
  | { name: "guess"; answerShown: boolean }
  | { name: "result"; winner: Winner };

/** 지목 결과 입력 → (역전 기회) → 정체 공개. 광고는 마지막 결과에만 둔다. */
export function RevealScreen({
  names,
  round,
  reversal,
  onComplete,
  onAgain,
  onSetup,
}: {
  names: string[];
  round: Round;
  reversal: boolean;
  onComplete: () => void;
  onAgain: () => void;
  onSetup: () => void;
}) {
  const [step, setStep] = useState<Step>({ name: "vote" });
  const [accused, setAccused] = useState<number[]>([]);
  const need = round.liars.length;
  const liarNames = round.liars.map((i) => names[i]).join(", ");

  function finish(result: Winner) {
    setStep({ name: "result", winner: result });
    onComplete();
  }

  function submit(picked: number[]) {
    setAccused(picked);
    const caught = caughtAll(round, picked);
    if (caught && reversal) setStep({ name: "guess", answerShown: false });
    else finish(winner(caught, reversal, false));
  }

  function toggle(i: number) {
    setAccused((current) => {
      if (current.includes(i)) return current.filter((n) => n !== i);
      // 정해진 수를 넘기면 먼저 고른 사람이 빠진다.
      return [...current, i].slice(-need);
    });
  }

  if (step.name === "vote") {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-bold">누구를 지목했나요?</h2>
        <p>
          동시에 손가락으로 가리킨 뒤, 가장 많이 지목된 <strong>{need}명</strong>을 고르세요.
        </p>
        <ul className="grid grid-cols-2 gap-3">
          {names.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                className={`btn-secondary text-base ${accused.includes(i) ? "!border-accent !bg-accent !text-accent-text" : ""}`}
                aria-pressed={accused.includes(i)}
                onClick={() => toggle(i)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn-primary" disabled={accused.length !== need} onClick={() => submit(accused)}>
          지목 확정
        </button>
        <button type="button" className="btn-secondary" onClick={() => submit([])}>
          의견이 갈려 지목하지 못했어요
        </button>
      </section>
    );
  }

  if (step.name === "guess") {
    return (
      <section className="flex flex-col gap-4 text-center">
        <p className="text-xl font-bold">라이어를 찾았어요!</p>
        <p className="text-3xl font-extrabold text-danger">{liarNames}</p>
        <p>
          라이어에게 역전 기회가 있어요. {round.categoryLabel} 제시어를 <strong>말로</strong> 맞혀 보세요.
          {need > 1 && " 둘 중 한 명만 맞혀도 역전이에요."}
        </p>
        {step.answerShown ? (
          <>
            <p className="card text-3xl font-extrabold">{round.word}</p>
            <button type="button" className="btn-primary" onClick={() => finish(winner(true, reversal, true))}>
              맞혔어요 (라이어 역전)
            </button>
            <button type="button" className="btn-secondary" onClick={() => finish(winner(true, reversal, false))}>
              틀렸어요
            </button>
          </>
        ) : (
          <button type="button" className="btn-primary" onClick={() => setStep({ name: "guess", answerShown: true })}>
            답을 말했어요. 정답 보기
          </button>
        )}
      </section>
    );
  }

  const accusedNames = accused.map((i) => names[i]).join(", ");
  return (
    <section className="flex flex-col gap-4 text-center">
      <h2 className="text-3xl font-extrabold">{step.winner === "citizens" ? "시민 승리!" : "라이어 승리!"}</h2>
      <dl className="card flex flex-col gap-3">
        <div>
          <dt className="text-sm text-text-muted">라이어</dt>
          <dd className="text-2xl font-extrabold text-danger">{liarNames}</dd>
        </div>
        <div>
          <dt className="text-sm text-text-muted">제시어 ({round.categoryLabel})</dt>
          <dd className="text-2xl font-extrabold">{round.word}</dd>
        </div>
        {round.foolWord !== null && (
          <div>
            <dt className="text-sm text-text-muted">라이어가 받은 제시어</dt>
            <dd className="text-lg font-bold">{round.foolWord}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm text-text-muted">지목</dt>
          <dd>{accusedNames || "지목하지 못함"}</dd>
        </div>
      </dl>
      <button type="button" className="btn-primary" onClick={onAgain}>
        한 판 더
      </button>
      <button type="button" className="btn-secondary" onClick={onSetup}>
        인원·규칙 바꾸기
      </button>
      <AdSlot />
    </section>
  );
}
