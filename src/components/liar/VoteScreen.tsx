"use client";

import { useState } from "react";
import { Heading } from "@/components/liar/Heading";
import { caughtAll, type Round, winner, type Winner } from "@/lib/liar/game";

type Step = "vote" | "guess" | "answer";

/** 가리킨 결과 입력 → (역전 기회). 정체는 다음 화면에서 공개한다. 광고를 두지 않는다. */
export function VoteScreen({
  names,
  round,
  reversal,
  onBack,
  onFinish,
}: {
  names: string[];
  round: Round;
  reversal: boolean;
  onBack: () => void;
  onFinish: (accused: number[], winner: Winner) => void;
}) {
  const [step, setStep] = useState<Step>("vote");
  const [accused, setAccused] = useState<number[]>([]);
  const need = round.liars.length;

  function submit(picked: number[]) {
    setAccused(picked);
    const caught = caughtAll(round, picked);
    if (caught && reversal) setStep("guess");
    else onFinish(picked, winner(caught, reversal, false));
  }

  function toggle(i: number) {
    setAccused((current) => {
      if (current.includes(i)) return current.filter((n) => n !== i);
      // 정해진 수를 넘기면 먼저 고른 사람이 빠진다.
      return [...current, i].slice(-need);
    });
  }

  if (step === "vote") {
    return (
      <section className="flex flex-col gap-4">
        <div>
          <Heading className="text-3xl">누가 가장 많이 지목됐나요?</Heading>
          <p className="mt-1 text-muted">{need === 1 ? "한 명을 골라요." : "라이어가 두 명이에요. 두 명을 골라요."}</p>
        </div>
        <ul className="grid grid-cols-2 gap-2.5">
          {names.map((name, i) => {
            const picked = accused.includes(i);
            return (
              <li key={name}>
                <button
                  type="button"
                  className={`btn-secondary min-h-14 text-xl ${picked ? "border-fg bg-fg text-bg" : ""}`}
                  aria-pressed={picked}
                  onClick={() => toggle(i)}
                >
                  {picked && <span aria-hidden="true">✓&nbsp;</span>}
                  {name}
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="btn-primary" disabled={accused.length !== need} onClick={() => submit(accused)}>
          정체 공개
        </button>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" className="btn-secondary" onClick={() => submit([])}>
            못 정했어요
          </button>
          <button type="button" className="btn-secondary" onClick={onBack}>
            더 이야기하기
          </button>
        </div>
      </section>
    );
  }

  const liarNames = round.liars.map((i) => names[i]).join(", ");
  return (
    // 단계마다 제목이 초점을 다시 받도록 key를 준다.
    <section key={step} className="flex flex-col gap-4 text-center">
      <p className="mt-4 text-lg">라이어를 찾았어요!</p>
      <Heading className="text-5xl leading-tight">{liarNames}</Heading>
      {step === "guess" ? (
        <>
          <p>
            마지막 기회! 라이어는 제시어({round.categoryLabel})가 뭔지 <strong>말로</strong> 맞혀 보세요. 맞히면
            역전이에요.
            {need > 1 && " 둘 중 한 명만 맞혀도 돼요."}
          </p>
          <button type="button" className="btn-primary mt-2" onClick={() => setStep("answer")}>
            말했어요. 정답 보기
          </button>
        </>
      ) : (
        <>
          <div className="card">
            <p className="text-muted">제시어</p>
            <p className="font-display text-4xl">{round.word}</p>
          </div>
          <p>라이어가 맞혔나요?</p>
          <div className="grid grid-cols-2 gap-2.5">
            {[true, false].map((guessed) => (
              <button
                key={String(guessed)}
                type="button"
                className="btn-secondary min-h-14 text-xl"
                onClick={() => onFinish(accused, winner(true, reversal, guessed))}
              >
                {guessed ? "맞혔어요" : "틀렸어요"}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
