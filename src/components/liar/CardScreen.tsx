"use client";

import { useState } from "react";
import { HoldToReveal } from "@/components/liar/HoldToReveal";
import { cardFor, type Round } from "@/lib/liar/game";

/** 이름 고르기 → 누르고 있는 동안 카드 보기. 모두 확인하면 토론으로 넘어간다. 광고를 두지 않는다. */
export function CardScreen({ names, round, onDone }: { names: string[]; round: Round; onDone: () => void }) {
  const [player, setPlayer] = useState<number | null>(null);
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set());
  const [revealed, setRevealed] = useState(false);
  const category = <p className="text-sm text-text-muted">카테고리 · {round.categoryLabel}</p>;

  if (player === null) {
    const left = names.length - seen.size;
    return (
      <section className="flex flex-col gap-4">
        {category}
        <p>자기 이름을 누르고 혼자만 카드를 확인하세요.</p>
        <ul className="grid grid-cols-2 gap-3">
          {names.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                className="btn-secondary text-base"
                onClick={() => {
                  setRevealed(false);
                  setPlayer(i);
                }}
              >
                {name}
                {seen.has(i) && <span className="block text-xs font-normal text-success">✓ 확인함</span>}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn-primary" disabled={left > 0} onClick={onDone}>
          {left > 0 ? `아직 ${left}명이 확인하지 않았어요` : "모두 확인했어요. 토론 시작"}
        </button>
      </section>
    );
  }

  const card = cardFor(round, player);
  return (
    <section className="flex flex-col gap-4">
      {category}
      <h2 className="text-xl font-bold">{names[player]} 님의 카드</h2>
      <p>다른 사람이 화면을 못 보게 한 뒤 아래 버튼을 누르세요.</p>
      <HoldToReveal
        key={player}
        onReveal={() => setRevealed(true)}
        secret={
          card.kind === "liar" ? (
            <>
              <p className="text-3xl font-extrabold text-danger">당신은 라이어</p>
              <p className="text-sm text-text-muted">제시어를 아는 척하며 알아내세요.</p>
            </>
          ) : (
            <>
              <p className="text-sm text-text-muted">제시어</p>
              <p className="text-4xl font-extrabold">{card.word}</p>
            </>
          )
        }
      />
      <button
        type="button"
        className="btn-secondary mt-4"
        disabled={!revealed}
        onClick={() => {
          setSeen(new Set(seen).add(player));
          setPlayer(null);
        }}
      >
        확인했어요. 다음 사람에게 넘기기
      </button>
      <button type="button" className="min-h-11 text-sm text-text-muted underline" onClick={() => setPlayer(null)}>
        이름 다시 고르기
      </button>
    </section>
  );
}
