import type { Metadata } from "next";
import { PlayersGame } from "@/components/players/PlayersGame";
import { GameShell } from "@/components/GameShell";

export const metadata: Metadata = {
  title: "선수 이름 맞추기",
  description: "국적·포지션·나이·소속팀 힌트를 열며 축구 선수 이름을 추리하는 게임.",
};

export default function PlayersPage() {
  return (
    <GameShell title="선수 이름 맞추기" rulesHref="/players/rules">
      <PlayersGame />
    </GameShell>
  );
}
