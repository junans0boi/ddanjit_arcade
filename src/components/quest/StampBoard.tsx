import { WEEKDAYS, weekOf } from "@/lib/quest/quest";

/** 이번 주 도장판. today가 없으면(첫 그리기) 빈 칸만 그린다. */
export function StampBoard({
  today,
  stamps,
  streak,
  title = "이번 주 도장",
  animateToday = false,
}: {
  today: string | null;
  stamps: readonly string[];
  streak: number;
  title?: string;
  animateToday?: boolean;
}) {
  const week = today ? weekOf(today) : WEEKDAYS.map(() => "");
  const stamped = new Set(stamps);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-extrabold">{title}</h2>
        {streak > 0 && <span className="text-sm font-extrabold text-danger">{streak}일 연속</span>}
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-1.5">
        {week.map((date, i) => {
          const on = date !== "" && stamped.has(date);
          const isToday = date === today;
          return (
            <li key={WEEKDAYS[i]} className="flex flex-col items-center gap-1.5 text-xs font-bold text-text-muted">
              {on ? (
                <span className={`stamp size-10 text-[11px] ${isToday && animateToday ? "animate-thud" : ""}`}>
                  딴짓
                </span>
              ) : (
                <span
                  className={`size-10 rounded-full border-2 border-dashed ${isToday ? "border-accent bg-accent/5" : "border-border"}`}
                />
              )}
              <span className={isToday ? "text-accent" : undefined}>
                {WEEKDAYS[i]}
                <span className="sr-only">
                  {isToday ? " 오늘" : ""} {on ? "도장 받음" : "도장 없음"}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
