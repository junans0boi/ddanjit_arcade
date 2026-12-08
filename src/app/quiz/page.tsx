import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { QuizGame } from "@/components/quiz/QuizGame";

export const metadata: Metadata = {
  title: "초성·속담 일일 퀴즈",
  description: "매일 바뀌는 초성 퀴즈와 속담 빈칸 퀴즈. 5번 안에 맞혀 보세요.",
  alternates: { canonical: "/quiz" },
};

export default function QuizPage() {
  return (
    <GameShell title="초성·속담 일일 퀴즈" rulesHref="/quiz/rules">
      <QuizGame />
    </GameShell>
  );
}
