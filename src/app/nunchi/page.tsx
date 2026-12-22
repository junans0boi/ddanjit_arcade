import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { Person } from "@/components/office";

export const metadata: Metadata = {
  title: "눈치",
  description: "하루 한 질문. 하나를 고르고 다수가 뭘 골랐을지 맞혀 보세요. 결과는 다음 날 0시에 나와요.",
  alternates: { canonical: "/nunchi" },
};

/** 자리만 잡아 둔 화면. 기능 작업이 채운다. */
export default function NunchiPage() {
  return (
    <GameShell title="눈치" rulesHref="/nunchi/rules" tone="night">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-20 text-center">
        <Person role="staff" facing="left" className="size-32" />
        <p className="font-display text-2xl">준비하고 있어요</p>
        <p className="text-muted">다들 눈치만 보는 중이에요.</p>
      </div>
    </GameShell>
  );
}
