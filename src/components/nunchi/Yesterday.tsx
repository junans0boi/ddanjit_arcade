"use client";

import { Person } from "@/components/office";
import {
  type Answer,
  type DayResult,
  hitPercent,
  majorityOf,
  type OpenResult,
  outcomeOf,
  percents,
  type Side,
  questionOf,
} from "@/lib/nunchi/nunchi";
import styles from "./nunchi.module.css";
import { SIDE } from "./sides";

const SIDES: Side[] = ["a", "b"];

export interface YesterdayProps {
  day: string;
  answer: Answer | null;
  result: DayResult | null;
  failed: boolean;
  onRetry: () => void;
  /** 방금 이 화면에서 열었으면 true. 이때만 움직인다. */
  fresh: boolean;
  onOpen: () => void;
  /** 어제를 지나친 사람이 오늘 답하기 전이면 true. 답한 뒤에 맞혀 볼 수 있게 결과를 가려 둔다. */
  held?: boolean;
}

/** 어제 결과. 답한 사람은 직접 열고, 지나친 사람은 오늘 답한 뒤에 맞혀 본다(CatchUp). */
export function Yesterday({ day, answer, result, failed, onRetry, fresh, onOpen, held }: YesterdayProps) {
  const question = questionOf(day);

  return (
    <section aria-labelledby="yesterday-title" className="card flex flex-col gap-3">
      <div>
        <h2 id="yesterday-title" className="text-sm text-muted">
          어제 질문
        </h2>
        <p className="font-display text-lg leading-snug">{question.text}</p>
      </div>
      {body()}
    </section>
  );

  function body() {
    if (!result) {
      return failed ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted">어제 결과를 불러오지 못했어요.</p>
          <button type="button" onClick={onRetry} className="btn-secondary !w-auto shrink-0">
            다시 불러오기
          </button>
        </div>
      ) : (
        <p role="status" className="flex min-h-12 items-center text-muted">
          결과를 가져오는 중…
        </p>
      );
    }

    if (!result.enough) {
      return (
        <div className="flex items-center gap-3">
          <Person role="staff" facing="left" className="size-12 shrink-0" />
          <p>
            어제는 답이 적어서 비율을 내지 않았어요.
            <span className="block text-sm text-muted">
              {answer ? `내 답은 “${question[answer.choice]}”. 옆 사람은 뭐라고 할까요?` : "옆 사람에게 직접 물어보세요."}
            </span>
          </p>
        </div>
      );
    }

    if (held) {
      return <p className="text-muted">오늘 질문에 답하면 어제 다수를 맞혀 볼 수 있어요.</p>;
    }

    if (answer && !answer.opened) {
      return (
        <>
          <p className="text-muted">
            내 예측: 다수는 <span className="text-fg">“{question[answer.guess]}”</span>
          </p>
          <button type="button" onClick={onOpen} className="btn-secondary !border-lamp">
            맞았는지 열어 보기
          </button>
        </>
      );
    }

    return (
      <div className="flex flex-col gap-3">
        <Crowd result={result} labels={question} mine={answer?.choice ?? null} fresh={fresh} />
        <div aria-live="polite" className={fresh ? styles.appear : undefined}>
          <Verdict answer={answer} result={result} />
        </div>
      </div>
    );
  }
}

/** 열 명이 비율대로 갈라 선다. 정확한 값은 아래 숫자로 적는다. */
export function Crowd({
  result,
  labels,
  mine,
  fresh,
}: {
  result: OpenResult;
  labels: Record<Side, string>;
  mine: Side | null;
  fresh: boolean;
}) {
  const percent = percents(result);
  const majority = majorityOf(result);

  return (
    <div>
      <div aria-hidden="true" className="grid grid-cols-10">
        {Array.from({ length: 10 }, (_, i) => {
          const side: Side = i * 10 + 5 < percent.a ? "a" : "b";
          return (
            <Person
              key={i}
              role="staff"
              color={SIDE[side].suit}
              facing={side === "a" ? "right" : "left"}
              className={`w-full ${fresh ? styles.arrive : ""}`}
              style={{ "--i": i } as React.CSSProperties}
            />
          );
        })}
      </div>
      <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        <span style={{ width: `${percent.a}%`, background: SIDE.a.face }} />
        <span style={{ width: `${percent.b}%`, background: SIDE.b.face }} />
      </div>
      <dl className={`mt-2 grid grid-cols-2 gap-4 ${fresh ? styles.appear : ""}`}>
        {SIDES.map((side) => (
          <div key={side} className={`flex flex-col ${side === "b" ? "text-right" : ""}`}>
            <dt className="order-2 leading-snug">
              {labels[side]}
              {mine === side && <span className="text-sm text-muted"> (내 답)</span>}
            </dt>
            <dd className={side === majority ? "" : "text-muted"}>
              <span className="font-display text-3xl">{percent[side]}%</span>
              <span className="text-sm"> {result[side].toLocaleString("ko-KR")}명</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Verdict({ answer, result }: { answer: Answer | null; result: OpenResult }) {
  const hit = hitPercent(result);
  if (!answer) {
    return (
      <p className="text-sm text-muted">
        {hit === null ? "정확히 반반으로 갈렸어요." : `다수를 맞힌 사람은 ${hit}%예요.`}
      </p>
    );
  }
  const outcome = outcomeOf(answer, result);
  const withMajority = answer.choice === majorityOf(result);
  const [title, line] =
    outcome === "tie"
      ? ["정확히 반반이에요", "이런 날은 아무도 못 맞혀요. 기록에도 넣지 않아요."]
      : outcome === "hit"
        ? ["다수를 맞혔어요", withMajority ? "나도 그 다수 중 한 명이었고요." : "알면서도 나는 반대로 골랐네요."]
        : ["빗나갔어요", withMajority ? "소수인 줄 알았는데 내가 다수였어요." : "다들 나 같을 줄 알았는데 아니었어요."];

  return (
    <p>
      <b className={`block font-display text-2xl font-normal ${outcome === "hit" ? "text-exit-ink" : ""}`}>{title}</b>
      {line}
      {hit !== null && <span className="block text-sm text-muted">맞힌 사람은 {hit}%예요.</span>}
      {!answer.sent && (
        <span className="block text-sm text-muted">내 답은 이 숫자에 들어가지 않았을 수 있어요.</span>
      )}
    </p>
  );
}

