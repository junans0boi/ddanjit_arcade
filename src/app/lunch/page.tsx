import type { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { GameShell } from "@/components/GameShell";
import { CreateRoom } from "@/components/lunch/CreateRoom";

export const metadata: Metadata = {
  title: "점심 메뉴 룰렛",
  description: "링크를 보내 메뉴를 모으고 한 번에 정하는 점심 룰렛. 로그인 없이 씁니다.",
  alternates: { canonical: "/lunch" },
};

export default function LunchPage() {
  return (
    <GameShell title="점심 메뉴 룰렛" rulesHref="/lunch/rules">
      <p className="text-text-muted">방을 만들어 링크를 보내면 각자 메뉴를 넣고, 방장이 룰렛을 돌려요.</p>
      <CreateRoom />
      <ul className="list-disc pl-5 text-sm leading-6 text-text-muted">
        <li>로그인 없이 쓰고, 방은 만든 지 48시간 뒤 삭제돼요.</li>
        <li>방 링크를 아는 사람은 누구나 메뉴를 보고 넣을 수 있어요. 개인정보는 적지 마세요.</li>
      </ul>
      <AdSlot />
    </GameShell>
  );
}
