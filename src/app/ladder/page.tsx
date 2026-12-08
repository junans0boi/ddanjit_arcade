import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { LadderTool } from "@/components/ladder/LadderTool";

export const metadata: Metadata = {
  title: "사다리·룰렛 내기",
  description: "이름을 적고 사다리나 룰렛으로 커피 내기와 당번을 정합니다. 입력한 내용은 서버로 보내지 않습니다.",
  alternates: { canonical: "/ladder" },
};

export default function LadderPage() {
  return (
    <GameShell title="사다리·룰렛 내기" rulesHref="/ladder/rules">
      <p className="text-text-muted">커피 내기, 당번 정하기. 입력한 이름은 서버로 보내지 않아요.</p>
      <LadderTool />
    </GameShell>
  );
}
