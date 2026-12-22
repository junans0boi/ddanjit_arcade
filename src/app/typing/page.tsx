import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { TypingTest } from "@/components/typing/TypingTest";

export const metadata: Metadata = {
  title: "타자 속도 테스트",
  description: "한글 문장을 따라 치고 분당 타수와 정확도를 확인하세요.",
  alternates: { canonical: "/typing" },
};

export default function TypingPage() {
  return (
    <GameShell title="타자" rulesHref="/typing/rules" tone="day">
      <TypingTest />
    </GameShell>
  );
}
