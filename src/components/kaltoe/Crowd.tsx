import { GRADE_CODES, GRADE_LABEL, type GradeCode, type OpenTally, tallyLine } from "@/lib/kaltoe/tally";

/** 남들은 어땠나: 한 줄과 등급 네 칸. 막대는 가장 많은 등급을 기준으로 그리고, 정확한 값은 사람 수로 적는다. */
export function Crowd({ tally, mine, isToday }: { tally: OpenTally; mine: GradeCode; isToday: boolean }) {
  const most = Math.max(...GRADE_CODES.map((code) => tally[code]));

  return (
    <section aria-label="남들의 퇴근" className="card">
      <p className="text-center">{tallyLine(tally, isToday)}</p>
      <ol className="mt-3 grid grid-cols-4 gap-2">
        {GRADE_CODES.map((code) => {
          const isMine = code === mine;
          return (
            <li key={code} className="flex flex-col items-center text-center">
              <span aria-hidden="true" className="flex h-12 w-full items-end border-b border-line">
                <span
                  className={`w-full rounded-t ${isMine ? "bg-lamp" : "bg-muted/50"}`}
                  style={{ height: `${(tally[code] / most) * 100}%` }}
                />
              </span>
              <span className={`mt-1 text-xs break-keep ${isMine ? "text-lamp" : "text-muted"}`}>{GRADE_LABEL[code]}</span>
              <span className="tabular-nums">{tally[code].toLocaleString("ko-KR")}명</span>
              {isMine && <span className="text-xs text-lamp">나</span>}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-xs text-muted">처음 나간 기록으로 셌어요.</p>
    </section>
  );
}
