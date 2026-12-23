"use client";

import { useEffect, useMemo } from "react";
import { Icon } from "@/components/Icon";
import { requestRecordsSync } from "@/components/records/records";
import { ATTENDANCE_KEY, EMPTY, parseAttendance } from "@/lib/attendance/attendance";
import { EMPTY_LEDGER, isEmpty, parseLedger, RECORDS_KEY, summarize } from "@/lib/records/records";
import { useStored } from "@/lib/storage";
import { useToday } from "@/lib/useToday";

/**
 * 홈 아래쪽의 접힌 칸. 이 브라우저에 남은 기록만 모아 보여 준다.
 * 기록이 하나도 없으면 아무것도 그리지 않는다. 연속 일수나 재촉하는 말은 넣지 않는다(D26).
 */
export function Records({ className = "" }: { className?: string }) {
  const today = useToday();
  const [attendance, , ready] = useStored(ATTENDANCE_KEY, parseAttendance, EMPTY);
  const [ledger] = useStored(RECORDS_KEY, parseLedger, EMPTY_LEDGER);
  const summary = useMemo(
    () => (today && ready ? summarize(ledger, attendance, today) : null),
    [today, ready, ledger, attendance],
  );

  // 자정이 지나면 어제 눈치 결과가 셀 수 있게 되므로 날짜가 바뀔 때도 맞춘다.
  useEffect(() => {
    if (today) requestRecordsSync();
  }, [today]);

  if (!summary || isEmpty(summary)) return null;
  const { days, kaltoe, nunchi, typing } = summary;

  return (
    <details className={`group border-t border-line ${className}`}>
      <summary className="flex min-h-14 cursor-pointer items-center gap-2 [&::-webkit-details-marker]:hidden">
        <h2 className="font-display text-xl">내 기록</h2>
        <span className="ml-auto text-sm text-muted">
          {days.total > 0 ? `이번 달 ${days.month}일 · 모두 ${days.total}일` : "펼쳐 보기"}
        </span>
        <Icon name="arrow" className="size-5 shrink-0 rotate-90 text-muted group-open:-rotate-90" />
      </summary>
      <dl className="[&>div]:flex [&>div]:gap-4 [&>div]:border-t [&>div]:border-line [&>div]:py-2.5 [&_dd]:min-w-0 [&_dd]:flex-1 [&_dt]:w-14 [&_dt]:shrink-0 [&_dt]:text-muted">
        <div>
          <dt>출근부</dt>
          <dd>
            {days.total > 0 ? (
              <>
                이번 달 <b className="font-display text-lg font-normal">{days.month}일</b>, 모두{" "}
                <b className="font-display text-lg font-normal">{days.total}일</b> 불을 껐어요
              </>
            ) : (
              "아직 불을 끈 날이 없어요"
            )}
          </dd>
        </div>
        {kaltoe && (
          <div>
            <dt>칼퇴</dt>
            <dd>
              <b className="font-display text-lg font-normal">{kaltoe.out}판</b> 나갔어요
              <span className="flex flex-wrap gap-x-3 text-sm text-muted">
                {kaltoe.grades.map(({ grade, count }) => (
                  <span key={grade} className="whitespace-nowrap">
                    {grade} {count}
                  </span>
                ))}
              </span>
              <span className="block text-sm text-muted">칼퇴는 최단 걸음으로 나간 판이에요.</span>
            </dd>
          </div>
        )}
        {nunchi && (
          <div>
            <dt>눈치</dt>
            <dd>
              결과가 나온 {nunchi.total}번 중 <b className="font-display text-lg font-normal">{nunchi.hits}번</b> 맞혔어요
            </dd>
          </div>
        )}
        {typing && (
          <div>
            <dt>타자</dt>
            <dd>
              최고 <b className="font-display text-lg font-normal">{typing.cpm}타</b>
              {typing.rank && <span className="block text-sm text-muted">{typing.rank.title}</span>}
            </dd>
          </div>
        )}
      </dl>
      <p className="border-t border-line py-2.5 text-sm text-muted">
        이 브라우저에 남은 기록만 세요. 어디로도 보내지 않아요.
      </p>
    </details>
  );
}
