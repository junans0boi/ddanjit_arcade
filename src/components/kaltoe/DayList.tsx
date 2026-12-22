import { Icon } from "@/components/Icon";
import { numberOf, pastDates, puzzleFor } from "@/lib/kaltoe/daily";
import type { DayRecord } from "@/lib/kaltoe/record";
import { gradeOf, titleOf } from "@/lib/kaltoe/result";
import { WEEKDAYS, weekdayOf } from "@/lib/time";

export interface DayListProps {
  today: string;
  /** 지금 열린 판 */
  selected: string;
  days: Record<string, DayRecord>;
  onSelect: (date: string) => void;
}

/** 오늘 판과 지난 7일 판 고르기, PC에서는 자판 안내까지 */
export function DayList({ today, selected, days, onSelect }: DayListProps) {
  const past = pastDates(today);
  const dates = [today, ...past];

  return (
    <>
      <section className="hidden lg:block lg:pt-3">
        <h2 className="font-display text-xl">자판으로 하기</h2>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-muted">
          <dt className="text-fg">방향키</dt>
          <dd>한 걸음</dd>
          <dt className="text-fg">스페이스</dt>
          <dd>가만히 한 걸음</dd>
          <dt className="text-fg">Z</dt>
          <dd>되돌리기</dd>
        </dl>
      </section>
      {(past.length > 0 || selected !== today) && (
        <section>
          <h2 className="font-display text-xl">다른 판</h2>
          <ul className="mt-1">
            {dates.map((date) => {
              const best = days[date]?.best;
              return (
                <li key={date} className="border-b border-line last:border-0">
                  <button
                    type="button"
                    aria-current={date === selected || undefined}
                    onClick={() => {
                      onSelect(date);
                      window.scrollTo({ top: 0 });
                    }}
                    className="flex min-h-13 w-full items-center gap-3 text-left aria-[current]:text-lamp"
                  >
                    <span className="font-display text-lg">
                      {date === today ? "오늘 판" : titleOf(numberOf(date)).replace("칼퇴 ", "")}
                    </span>
                    <span className="text-muted">{WEEKDAYS[weekdayOf(date)]}</span>
                    <span className="ml-auto text-muted">
                      {best
                        ? `${gradeOf(best.steps, puzzleFor(date).best)} · ${best.steps}걸음`
                        : days[date]?.started
                          ? "하던 중"
                          : "아직"}
                    </span>
                    <Icon name="arrow" className="size-5 text-muted" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-sm text-muted">도장은 오늘 판에서만 찍혀요.</p>
        </section>
      )}
    </>
  );
}
