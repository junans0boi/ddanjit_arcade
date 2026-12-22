import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { Person } from "@/components/office";

export const metadata: Metadata = {
  title: "퇴근 레이스",
  description: "이름을 넣으면 사무실 사람들이 퇴근길을 달려요. 2명부터 12명까지, 30초 관전으로 오늘 당번을 뽑아요.",
  alternates: { canonical: "/race" },
};

/** 자리만 잡아 둔 화면. 기능 작업이 채운다. */
export default function RacePage() {
  return (
    <GameShell title="퇴근 레이스" rulesHref="/race/rules" tone="night">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-20 text-center">
        <Person role="me" facing="right" hasBag className="size-32" />
        <p className="font-display text-2xl">준비하고 있어요</p>
        <p className="text-muted">신발 끈을 묶고 있어요.</p>
      </div>
    </GameShell>
  );
}
