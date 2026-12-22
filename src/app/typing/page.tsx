import type { Metadata } from "next";
import { TypingGame } from "@/components/typing/TypingGame";

export const metadata: Metadata = {
  title: "타자 속도 테스트",
  description: "직장인 문장 세 개를 따라 치면 분당 타수와 정확도로 내 손가락의 직급을 알려 드려요.",
  alternates: { canonical: "/typing" },
};

export default function TypingPage() {
  return <TypingGame />;
}
