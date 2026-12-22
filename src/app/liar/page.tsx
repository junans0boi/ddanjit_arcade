import type { Metadata } from "next";
import { LiarGame } from "@/components/liar/LiarGame";

export const metadata: Metadata = {
  title: "라이어게임",
  description: "폰 하나를 돌려 가며 제시어를 보고 라이어를 찾는 모임 게임. 3~10명, 인원만 고르면 바로 시작해요.",
  alternates: { canonical: "/liar" },
};

export default function LiarPage() {
  return <LiarGame />;
}
