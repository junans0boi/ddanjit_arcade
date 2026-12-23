import type { Metadata } from "next";
import { RaceGame } from "@/components/race/RaceGame";

export const metadata: Metadata = {
  title: "퇴근 레이스",
  description: "이름을 넣으면 사무실 사람들이 퇴근길을 달려요. 2명부터 30명까지, 30초 관전으로 오늘 당번을 뽑아요.",
  alternates: { canonical: "/race" },
};

export default function RacePage() {
  return <RaceGame />;
}
