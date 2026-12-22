import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { SalaryClock } from "@/components/salary/SalaryClock";

export const metadata: Metadata = {
  title: "월급 시계",
  description: "월급과 근무 시간을 넣으면 오늘 번 돈이 초 단위로 올라갑니다. 입력값은 브라우저에만 저장합니다.",
  alternates: { canonical: "/salary" },
};

export default function SalaryPage() {
  return (
    <GameShell title="월급 시계" rulesHref="/salary/rules" tone="day">
      <SalaryClock />
    </GameShell>
  );
}
