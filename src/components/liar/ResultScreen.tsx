"use client";

import Link from "next/link";
import { StampLine } from "@/components/attendance/StampLine";
import { Icon } from "@/components/Icon";
import { Heading } from "@/components/liar/Heading";
import { ShareActions } from "@/components/ShareActions";
import { gameOf } from "@/lib/games";
import { type Round, shareText, type Winner, winnerLabel } from "@/lib/liar/game";

/** 정체 공개. 라이어와 제시어가 먼저, 도장과 권유는 맨 아래. */
export function ResultScreen({
  names,
  round,
  accused,
  winner,
  onAgain,
  onSetup,
}: {
  names: string[];
  round: Round;
  accused: number[];
  winner: Winner;
  onAgain: () => void;
  onSetup: () => void;
}) {
  const kaltoe = gameOf("kaltoe");

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-1 text-center transition duration-200 starting:scale-90 starting:opacity-0">
        <Heading className="text-2xl">{winnerLabel(winner)}</Heading>
        <div className="mt-2 w-full rounded-2xl bg-fg px-4 py-5 text-bg">
          <p>라이어</p>
          <p className="font-display text-5xl leading-tight">{round.liars.map((i) => names[i]).join(", ")}</p>
        </div>
        <div className="mt-2 w-full rounded-2xl bg-floor px-4 py-5 text-ink">
          <p>제시어</p>
          <p className="font-display text-4xl leading-tight">{round.word}</p>
          {round.foolWord !== null && <p className="mt-1">라이어가 받은 카드: {round.foolWord}</p>}
        </div>
        <p className="mt-2 text-muted">
          지목: {accused.length > 0 ? accused.map((i) => names[i]).join(", ") : "못 정했어요"}
        </p>
      </div>

      <button type="button" className="btn-primary" onClick={onAgain}>
        한 판 더
      </button>
      <button type="button" className="btn-secondary" onClick={onSetup}>
        인원·규칙 바꾸기
      </button>

      {/* 노란 버튼은 "한 판 더" 하나만 둔다. */}
      <div className="[&_.btn-primary]:bg-surface [&_.btn-primary]:text-fg">
        <ShareActions slug="liar" text={shareText(round, names, winner)} url="/liar" />
      </div>

      <div className="flex items-center justify-between gap-3">
        <StampLine />
        {kaltoe.open && (
          <Link href={kaltoe.href} className="flex min-h-11 shrink-0 items-center font-display text-lg">
            오늘의 {kaltoe.title}
            <Icon name="arrow" />
          </Link>
        )}
      </div>
    </section>
  );
}
