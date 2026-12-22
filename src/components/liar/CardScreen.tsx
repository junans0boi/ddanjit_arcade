"use client";

import { useState } from "react";
import { Heading } from "@/components/liar/Heading";
import { HoldToReveal } from "@/components/liar/HoldToReveal";
import { afterLook, cardFor, defaultName, type Look, type Round } from "@/lib/liar/game";

/** 제시어 아래 한 줄 */
export const cardHint = (round: Round) =>
  round.foolWord === null ? "라이어가 눈치 못 채게 설명해요" : "내가 라이어일 수도 있어요";

/** 폰을 받은 순서대로 카드를 본다. 마지막 사람이 손을 떼면 토론으로 넘어간다. 광고를 두지 않는다. */
export function CardScreen({ names, round, onDone }: { names: string[]; round: Round; onDone: () => void }) {
  const [turn, setTurn] = useState(0);

  // key로 화면을 통째로 새로 만들어 앞사람의 상태가 이어지지 않게 한다.
  return (
    <Turn
      key={turn}
      names={names}
      turn={turn}
      round={round}
      onNext={() => (turn === names.length - 1 ? onDone() : setTurn(turn + 1))}
    />
  );
}

function Turn({
  names,
  turn,
  round,
  onNext,
}: {
  names: string[];
  turn: number;
  round: Round;
  onNext: () => void;
}) {
  const [seen, setSeen] = useState(false);
  const [tooShort, setTooShort] = useState(false);
  const isLast = turn === names.length - 1;
  const name = names[turn];
  const hasName = name !== defaultName(turn);

  function onHide(look: Look) {
    const next = afterLook(look, isLast);
    setTooShort(next === "again");
    if (next === "again") return;
    setSeen(true);
    if (next === "discuss") onNext();
  }

  const covered = tooShort ? "조금 더 길게 누르고 있어요" : seen ? "잘 가렸어요" : "가려져 있어요";
  const next = isLast ? "토론 시작" : `${names[turn + 1]}에게 넘기기`;
  const waiting = isLast ? "마지막이에요. 손을 떼면 토론 시작" : "카드를 보면 넘길 수 있어요";

  return (
    <section className="flex flex-col gap-4">
      <div>
        <p className="flex justify-between gap-4 text-muted">
          <span>카테고리: {round.categoryLabel}</span>
          <span>
            {names.length}명 중 {turn + 1}번째
          </span>
        </p>
        <Heading className="mt-2 text-4xl">{name} 차례</Heading>
        <p className="mt-1">
          {hasName ? `${name} 혼자만 보세요.` : `지금 폰을 든 사람이 ${name}이에요. 혼자만 보세요.`}
        </p>
      </div>

      <HoldToReveal card={cardFor(round, turn)} hint={cardHint(round)} covered={covered} seen={seen} onHide={onHide} />

      {/* 보기 버튼과 떨어진 자리에 두고 보기 전에는 꺼 둔다. 두 번 눌러도 다음 사람 카드가 열리지 않는다. */}
      <button
        type="button"
        className={seen ? "btn-primary" : "btn-secondary min-h-14"}
        disabled={!seen}
        onClick={onNext}
      >
        {seen ? next : waiting}
      </button>
    </section>
  );
}
