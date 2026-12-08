import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { LunchRoom } from "@/components/lunch/LunchRoom";

export const metadata: Metadata = { title: "점심 룰렛 방", robots: { index: false, follow: false } };

/** 광고 스크립트에 방 주소가 전해지지 않도록 방 화면에는 광고를 두지 않는다. */
export default async function LunchRoomPage({ params }: PageProps<"/lunch/[roomId]">) {
  const { roomId } = await params;
  return (
    <GameShell title="점심 메뉴 룰렛" rulesHref="/lunch/rules">
      <LunchRoom key={roomId} roomId={roomId} />
    </GameShell>
  );
}
