import { type HistoryItem, majorityOf, percents, recentRecord } from "@/lib/nunchi/nunchi";

const OUTCOME = { hit: "맞힘", miss: "빗나감", tie: "반반", few: "접음" } as const;

/** 최근 예측 기록. 어제 것은 위에서 크게 보여 주므로 목록에서 뺀다. */
export function History({ items, yesterday }: { items: HistoryItem[]; yesterday: string }) {
  const { hits, total } = recentRecord(items);
  const older = items.filter(({ answer }) => answer.day !== yesterday).slice(0, 5);
  if (total === 0 && older.length === 0) return null;

  return (
    <section aria-labelledby="history-title" className="border-t-2 border-line pt-4 lg:border-0 lg:pt-0">
      <h2 id="history-title" className="font-display text-xl">
        {total > 0 ? `최근 예측 ${total}번 중 ${hits}번 맞혔어요` : "지난 질문"}
      </h2>
      <ul className="divide-y divide-line">
        {older.map(({ answer, question, result, outcome }) => {
          const majority = result.enough ? majorityOf(result) : null;
          return (
            <li key={answer.day} className="flex items-start justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block leading-snug">{question.text}</span>
                <span className="text-sm text-muted">
                  {Number(answer.day.slice(5, 7))}월 {Number(answer.day.slice(8))}일
                  {result.enough && majority && ` · “${question[majority]}” ${percents(result)[majority]}%`}
                  {outcome === "few" && " · 사람이 적었어요"}
                </span>
              </span>
              <span className={`shrink-0 font-display ${outcome === "hit" ? "text-exit-ink" : "text-muted"}`}>
                {OUTCOME[outcome]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
