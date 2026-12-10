"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { GAMES } from "@/lib/games";
import { QUEST_LABELS, QUESTS_PER_DAY } from "@/lib/quest/quest";
import { StampBoard } from "./StampBoard";
import { useQuest } from "./questStore";

/** 오늘의 딴짓: 하루 3판. 다 하면 오늘 도장. */
export function QuestCard() {
  const quest = useQuest();
  const quests = quest?.quests ?? [];
  const done = quest?.done ?? [];
  const count = quests.filter((slug) => done.includes(slug)).length;
  const total = quest ? quests.length : QUESTS_PER_DAY;
  const finished = quest !== null && count === total;

  return (
    <section aria-labelledby="quest-title" className="flex flex-col gap-3.5 rounded-[22px] bg-accent p-5 text-white">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 id="quest-title" className="text-sm font-bold opacity-85">
            오늘의 딴짓
          </h2>
          <p className="font-display text-[34px] leading-tight tabular-nums" aria-label={`${total}개 중 ${count}개 완료`}>
            {count} / {total}
          </p>
        </div>
        <p className="text-right text-[13px] font-bold opacity-90">
          {finished ? (
            <>
              오늘 도장
              <br />
              받았어요!
            </>
          ) : (
            <>
              다 하면
              <br />
              오늘 도장
            </>
          )}
        </p>
      </div>
      <div className="h-3 overflow-hidden rounded-md bg-white/25" aria-hidden="true">
        <i
          className="block h-full rounded-md bg-gold transition-[width] duration-500"
          style={{ width: `${(count / total) * 100}%` }}
        />
      </div>
      <ul className="flex min-h-[7.5rem] flex-col gap-2.5">
        {quests.map((slug) => {
          const isDone = done.includes(slug);
          const href = GAMES.find((game) => game.slug === slug)?.href ?? "/";
          return (
            <li key={slug} className="flex min-h-9 items-center gap-2.5 text-[15px] font-bold">
              <span
                className={`grid size-[26px] shrink-0 place-items-center rounded-full ${
                  isDone ? "bg-gold text-text-primary" : "border-2 border-white/60"
                }`}
              >
                {isDone && <Icon name="check" className="size-4" />}
              </span>
              <span className={isDone ? "opacity-80" : undefined}>
                {QUEST_LABELS[slug]}
                {isDone && <span className="sr-only"> (완료)</span>}
              </span>
              {!isDone && (
                <Link
                  href={href}
                  className="ml-auto shrink-0 rounded-[10px] bg-white px-3 py-2 text-[13px] font-extrabold text-accent transition-transform active:scale-95"
                >
                  하러 가기
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** 이번 주 도장 카드 */
export function StampCard() {
  const quest = useQuest();
  return (
    <section className="card">
      <StampBoard
        today={quest?.today ?? null}
        stamps={quest?.stamps ?? []}
        streak={quest?.streak ?? 0}
        animateToday
      />
    </section>
  );
}
