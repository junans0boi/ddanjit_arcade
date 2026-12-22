import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { ExitDoor } from "@/components/office";

export const metadata: Metadata = {
  title: "칼퇴",
  description: "부장님 시선을 피해 가방을 챙겨 퇴근하는 하루 한 판 퍼즐. 매일 0시에 새 판이 나와요.",
  alternates: { canonical: "/kaltoe" },
};

/** 자리만 잡아 둔 화면. 기능 작업이 채운다. */
export default function KaltoePage() {
  return (
    <GameShell title="칼퇴" rulesHref="/kaltoe/rules" tone="night">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 pb-20 text-center">
        <ExitDoor className="size-32" />
        <p className="font-display text-2xl">준비하고 있어요</p>
        <p className="text-muted">곧 문이 열려요.</p>
      </div>
    </GameShell>
  );
}
