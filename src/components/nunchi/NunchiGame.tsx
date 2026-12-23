"use client";

import { useMemo, useState } from "react";
import { GameShell } from "@/components/GameShell";
import { answerOn, catchUpOf, FIRST_DAY, historyOf, updateAnswer } from "@/lib/nunchi/nunchi";
import { addDays } from "@/lib/time";
import { useToday } from "@/lib/useToday";
import { CatchUp } from "./CatchUp";
import { History } from "./History";
import { Today } from "./Today";
import { changeNunchi, useNunchi } from "./useNunchi";
import { Yesterday } from "./Yesterday";

/** 아직 기록이 없는 사람에게 보이는 안내 */
function Guide() {
  return (
    <section aria-labelledby="guide-title">
      <h2 id="guide-title" className="font-display text-xl">
        눈치 보는 순서
      </h2>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted">
        <li>내 마음대로 하나 골라요.</li>
        <li>다수가 고른 쪽을 맞혀요.</li>
        <li>내일 0시에 맞았는지 열어 봐요.</li>
      </ol>
    </section>
  );
}

/** 하루 한 질문. 위는 어제 결과, 아래는 오늘 질문이다. 어제를 지나친 사람은 오늘 답한 뒤에 어제 다수를 맞혀 본다. */
export function NunchiGame() {
  const today = useToday();
  const { state, ready, resultsFailed, retry } = useNunchi(today);
  const [openedNow, setOpenedNow] = useState<string | null>(null);
  const history = useMemo(() => (today ? historyOf(state, today) : []), [state, today]);

  return (
    <GameShell
      title="눈치"
      rulesHref="/nunchi/rules"
      tone="night"
      aside={
        <>
          {today && history.length > 0 && <History items={history} yesterday={addDays(today, -1)} />}
          {history.length === 0 && <Guide />}
          <p className="text-sm text-muted">
            재미로 보는 집계예요. 누가 골랐는지는 남기지 않고 개수만 세요.
          </p>
        </>
      }
    >
      {today && ready ? content(today) : <p className="py-10 text-center text-muted">오늘 질문을 꺼내는 중…</p>}
    </GameShell>
  );

  function content(day: string) {
    const yesterday = addDays(day, -1);
    const answered = answerOn(state, yesterday);
    const answer = answerOn(state, day);
    // 어제를 지나친 사람은 오늘 답한 뒤에 어제 다수를 맞혀 본다. 그동안 위의 어제 결과는 가려 둔다.
    const catchUp = catchUpOf(state, day);
    const hasYesterday = (answered !== null || yesterday >= FIRST_DAY) && !(catchUp && answer);
    return (
      <div className="flex flex-col gap-6">
        {hasYesterday && (
          <Yesterday
            day={yesterday}
            answer={answered}
            result={state.results[yesterday] ?? null}
            failed={resultsFailed}
            onRetry={retry}
            held={catchUp !== null}
            fresh={openedNow === yesterday}
            onOpen={() => {
              setOpenedNow(yesterday);
              changeNunchi((current) => updateAnswer(current, yesterday, { opened: true }));
            }}
          />
        )}
        <Today
          key={day}
          day={day}
          answer={answer}
          roomy={!hasYesterday}
          afterDone={catchUp && <CatchUp today={day} catchUp={catchUp} />}
        />
      </div>
    );
  }
}
