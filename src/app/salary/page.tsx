import type { Metadata } from "next";
import { SalaryClock } from "@/components/salary/SalaryClock";

export const metadata: Metadata = {
  title: "월급 시계",
  description: "오늘 번 돈이 실시간으로 오르고 퇴근까지 남은 시간이 보여요. 넣은 값은 이 브라우저에만 남아요.",
  alternates: { canonical: "/salary" },
};

export default function SalaryPage() {
  return <SalaryClock />;
}
