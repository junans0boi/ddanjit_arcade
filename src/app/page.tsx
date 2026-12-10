import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { BossSettings } from "@/components/portal/BossSettings";
import { GameList } from "@/components/portal/GameList";
import { TodayQuiz } from "@/components/portal/TodayQuiz";
import { QuestCard, StampCard } from "@/components/quest/QuestCard";
import { CATEGORY_LABELS } from "@/lib/games";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * 모바일: 오늘의 딴짓 → 도장판 → 게임 목록 한 줄.
 * PC(lg 이상): 왼쪽에 내 진행, 오른쪽에 게임 격자. 사무실 화면이라 장식을 줄인다.
 */
export default function Home() {
  return (
    <>
      <header className="w-full lg:bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center gap-7 px-[18px] lg:h-[68px] lg:max-w-6xl lg:px-12">
          <h1 className="font-display text-2xl text-accent">
            {SITE_NAME}
            <span className="sr-only"> — {SITE_DESCRIPTION}</span>
          </h1>
          <nav aria-label="갈래" className="hidden gap-7 text-[15px] font-bold text-text-muted lg:flex">
            {Object.entries(CATEGORY_LABELS).map(([category, label]) => (
              <a key={category} href={`#games-${category}`} className="hover:text-accent">
                {label}
              </a>
            ))}
          </nav>
          <p className="ml-auto hidden items-center gap-2.5 text-[13px] font-bold text-text-muted lg:flex">
            <kbd className="rounded-md border border-b-[3px] border-border bg-surface px-[7px] py-[3px] text-xs font-extrabold">
              Esc
            </kbd>
            보스 키
          </p>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-[18px] pt-1 pb-8 lg:grid lg:max-w-6xl lg:grid-cols-[340px_minmax(0,1fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:items-start lg:gap-6 lg:px-12 lg:pt-8">
        <div className="lg:col-start-1 lg:row-start-1">
          <QuestCard />
        </div>
        <div className="lg:col-start-1 lg:row-start-2">
          <StampCard />
        </div>
        <div className="flex flex-col gap-6 lg:col-start-2 lg:row-span-4 lg:row-start-1">
          <TodayQuiz />
          <GameList />
          <AdSlot />
        </div>
        <div className="lg:col-start-1 lg:row-start-3">
          <BossSettings />
        </div>
      </main>
    </>
  );
}
