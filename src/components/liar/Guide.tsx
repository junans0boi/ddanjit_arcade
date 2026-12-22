/** 처음 하는 사람을 위한 짧은 안내. 모바일은 판 아래, PC는 판 옆에 온다. */
const STEPS = [
  "폰을 한 명씩 돌려 카드를 봐요. 딱 한 명, 라이어만 제시어를 몰라요.",
  "돌아가며 제시어를 한 마디로 설명해요. 너무 쉬우면 라이어가 눈치채요.",
  "하나, 둘, 셋에 라이어 같은 사람을 동시에 가리켜요.",
];

const QUESTIONS = [
  "마지막으로 본 게 언제예요?",
  "우리 집에도 있어요?",
  "어릴 때랑 지금이랑 느낌이 달라요?",
  "이걸 싫어하는 사람도 있을까요?",
  "떠오르는 색이 있어요?",
];

export function HowTo() {
  return (
    <section>
      <h2 className="font-display text-xl">이렇게 해요</h2>
      <ol className="mt-2 flex flex-col gap-2">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="w-3 shrink-0 font-display text-xl leading-6 text-lamp">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Questions() {
  return (
    <section>
      <h2 className="font-display text-xl">말이 막히면 물어봐요</h2>
      <ul className="mt-2 flex flex-col gap-2 text-muted">
        {QUESTIONS.map((question) => (
          <li key={question}>“{question}”</li>
        ))}
      </ul>
    </section>
  );
}
