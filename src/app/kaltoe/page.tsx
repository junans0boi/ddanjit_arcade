import type { Metadata } from "next";
import { KaltoeGame } from "@/components/kaltoe/KaltoeGame";

export const metadata: Metadata = {
  title: "칼퇴",
  description: "부장님 시선을 피해 가방을 챙겨 퇴근하는 하루 한 판 퍼즐. 매일 0시에 새 판이 나와요.",
  alternates: { canonical: "/kaltoe" },
};

export default function KaltoePage() {
  return <KaltoeGame />;
}
