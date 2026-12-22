"use client";

import { useEffect, useRef } from "react";
import { Person } from "@/components/office";
import { ShareActions } from "@/components/ShareActions";
import { nextHint, RANKS, rankOf } from "@/lib/typing/rank";
import { judge, MIN_ACCURACY, type Score, type Verdict } from "@/lib/typing/score";
import styles from "./typing.module.css";

export interface RoundResult {
  score: Score;
  /** 이번 판 전까지의 최고 타수 */
  previous?: number;
  isNewBest: boolean;
}

const REJECTED: Record<Exclude<Verdict, "ok">, { title: string; line: string }> = {
  sloppy: {
    title: "결재 반려",
    line: `정확도 ${MIN_ACCURACY}%부터 직급을 드려요. 오타가 본문을 이겼어요.`,
  },
  tooFast: {
    title: "인사팀 확인 중",
    line: "사람 손으로는 어려운 속도라 기록하지 않았어요.",
  },
};

function compareBest({ score, previous, isNewBest }: RoundResult): string {
  if (previous === undefined) return "첫 기록이에요. 다음 상대는 이 숫자예요.";
  if (isNewBest) return `최고 기록! 전보다 ${score.cpm - previous}타 빨라졌어요.`;
  if (previous === score.cpm) return "최고 기록과 똑같아요. 이것도 재주예요.";
  return `내 최고 기록은 ${previous}타예요. ${previous - score.cpm}타 차이.`;
}

function compareChallenge(cpm: number, challenge: number): string {
  if (cpm === challenge) return `상대도 ${challenge}타. 비겼어요.`;
  return cpm > challenge
    ? `상대는 ${challenge}타. ${cpm - challenge}타 차이로 이겼어요!`
    : `상대는 ${challenge}타. ${challenge - cpm}타 모자라요.`;
}

export function Result({
  challenge,
  onRestart,
  ...result
}: RoundResult & { challenge: number | null; onRestart: () => void }) {
  const { score } = result;
  const verdict = judge(score);
  const ok = verdict === "ok";
  const rank = ok ? rankOf(score) : RANKS[0];
  const { title, line } = ok ? rank : REJECTED[verdict];
  const hint = ok ? nextHint(score) : null;

  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <div className={`${styles.badge} relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl bg-white pb-5 text-ink`}>
        <div className="flex h-11 items-center justify-center" style={{ background: ok ? rank.color : "#8a91b8" }}>
          <span className="h-2.5 w-16 rounded-full bg-night" />
        </div>
        <div className="flex flex-col items-center px-5 pt-3 text-center">
          <Person role="me" color={rank.color} className="size-24" />
          <h2 ref={heading} tabIndex={-1} className="mt-1 font-display text-3xl leading-tight" style={{ outline: "none" }}>
            {title}
          </h2>
          <p className="mt-1.5">{line}</p>
          <dl className="mt-4 flex items-end justify-center gap-8">
            <div className="flex flex-col-reverse">
              <dt className="text-sm text-[#555c85]">분당 타수</dt>
              <dd className="font-display text-4xl leading-none tabular-nums">{score.cpm.toLocaleString("ko-KR")}타</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-sm text-[#555c85]">정확도</dt>
              <dd className="font-display text-4xl leading-none tabular-nums">{score.accuracy}%</dd>
            </div>
          </dl>
        </div>
        {!ok && (
          <p
            aria-hidden="true"
            className="absolute top-16 right-5 rotate-12 rounded-lg border-4 border-[#c62839] px-2 font-display text-2xl text-[#c62839]"
          >
            {verdict === "sloppy" ? "반려" : "보류"}
          </p>
        )}
      </div>

      {ok ? (
        <>
          <div className="text-center">
            <p className="font-display text-lg">{compareBest(result)}</p>
            {challenge !== null && <p>{compareChallenge(score.cpm, challenge)}</p>}
            {hint && <p className="text-muted">{hint}</p>}
          </div>
          <ShareActions
            slug="typing"
            text={`[딴짓오락실] 내 손가락의 직급\n${rank.title}\n분당 ${score.cpm}타, 정확도 ${score.accuracy}%`}
            url={`/typing?s=${score.cpm}`}
            card={{
              eyebrow: "내 손가락의 직급",
              title: rank.title,
              score: `분당 ${score.cpm}타, 정확도 ${score.accuracy}%`,
              description: rank.line,
            }}
          />
          <button type="button" className="btn-secondary -mt-4" onClick={onRestart}>
            한 판 더
          </button>
        </>
      ) : (
        <button type="button" className="btn-primary" onClick={onRestart}>
          다시 치기
        </button>
      )}
    </>
  );
}
