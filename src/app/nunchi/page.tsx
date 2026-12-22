import type { Metadata } from "next";
import { NunchiGame } from "@/components/nunchi/NunchiGame";

export const metadata: Metadata = {
  title: "눈치",
  description: "하루 한 질문. 하나를 고르고 다수가 뭘 골랐을지 맞혀 보세요. 결과는 다음 날 0시에 나와요.",
  alternates: { canonical: "/nunchi" },
};

export default function NunchiPage() {
  return <NunchiGame />;
}
