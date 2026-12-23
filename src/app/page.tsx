import type { Metadata } from "next";
import { BossSettings } from "@/components/boss/BossSettings";
import { GameRow } from "@/components/home/GameRow";
import { Hero } from "@/components/home/Hero";
import { Records } from "@/components/home/Records";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main className="relative">
      <Hero />
      <div className="mx-auto flex max-w-xl flex-col gap-7 px-5 pt-5 lg:grid lg:max-w-6xl lg:grid-cols-2 lg:gap-x-16 lg:px-10 lg:pt-9">
        <section aria-labelledby="together">
          <h2 id="together" className="font-display text-xl text-muted">
            같이
          </h2>
          <GameRow slug="liar" />
          <GameRow slug="race" />
        </section>
        <section aria-labelledby="quick">
          <h2 id="quick" className="font-display text-xl text-muted">
            잠깐
          </h2>
          <GameRow slug="typing" />
          <GameRow slug="salary" />
        </section>
        <Records className="lg:col-span-2" />
        <div className="border-t border-line pt-6 lg:col-span-2">
          <BossSettings />
        </div>
      </div>
    </main>
  );
}
