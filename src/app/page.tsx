import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { BossSettings } from "@/components/portal/BossSettings";
import { GameList } from "@/components/portal/GameList";
import { TodayQuiz } from "@/components/portal/TodayQuiz";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 py-8">
      <header>
        <h1 className="text-3xl font-extrabold">{SITE_NAME}</h1>
        <p className="mt-1 text-text-muted">{SITE_DESCRIPTION}</p>
      </header>
      <TodayQuiz />
      <GameList />
      <BossSettings />
      <AdSlot />
    </main>
  );
}
