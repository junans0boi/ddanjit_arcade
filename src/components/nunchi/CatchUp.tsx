"use client";

import { useEffect, useRef, useState } from "react";
import { addLateGuess, type CatchUp as CatchUpData, hitPercent, questionOf, type Side } from "@/lib/nunchi/nunchi";
import styles from "./nunchi.module.css";
import { SIDE } from "./sides";
import { changeNunchi } from "./useNunchi";
import { Crowd } from "./Yesterday";

const SIDES: Side[] = ["a", "b"];

/** 어제를 지나친 사람이 오늘 답한 직후에 받는 진짜 결과 하나. 고르면 어제 비율이 바로 열린다. 집계에는 넣지 않는다. */
export function CatchUp({ today, catchUp }: { today: string; catchUp: CatchUpData }) {
  const { day, result, majority, guess } = catchUp;
  const question = questionOf(day);
  const [fresh, setFresh] = useState(false);
  const verdict = useRef<HTMLParagraphElement>(null);

  // 누른 단추가 사라지므로 초점을 결과로 옮긴다.
  useEffect(() => {
    if (fresh) verdict.current?.focus({ preventScroll: true });
  }, [fresh]);

  return (
    <section aria-labelledby="catch-up-title" className="card flex flex-col gap-3">
      <div>
        <h3 id="catch-up-title" className="text-sm text-muted">
          {guess ? "어제 질문" : "어제 질문, 다수는 어느 쪽이었을까요?"}
        </h3>
        <p className="font-display text-lg leading-snug">{question.text}</p>
      </div>
      {guess ? (
        <>
          <Crowd result={result} labels={question} mine={null} fresh={fresh} />
          <p ref={verdict} tabIndex={-1} className={`outline-none ${fresh ? styles.appear : ""}`}>
            <b className={`block font-display text-2xl font-normal ${guess === majority ? "text-exit-ink" : ""}`}>
              {guess === majority ? "다수를 맞혔어요" : "빗나갔어요"}
            </b>
            내 예측은 “{question[guess]}”, 다수는 “{question[majority]}”.
            <span className="block text-sm text-muted">
              어제 답한 사람 중에는 {hitPercent(result)}%가 맞혔어요. 이건 예측 기록에 넣지 않아요.
            </span>
          </p>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {SIDES.map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => {
                  setFresh(true);
                  changeNunchi((state) => addLateGuess(state, today, side));
                }}
                style={{ background: SIDE[side].face }}
                className="flex min-h-16 cursor-pointer items-center rounded-2xl px-4 py-3 text-left font-display text-lg leading-tight text-ink transition-transform duration-150 active:scale-[0.98]"
              >
                {question[side]}
              </button>
            ))}
          </div>
          <p className="text-sm text-muted">고르면 어제 결과가 바로 열려요.</p>
        </>
      )}
    </section>
  );
}
