import type { Metadata } from "next";
import { GameShell } from "@/components/GameShell";
import { WordChainGame } from "@/components/wordchain/WordChainGame";

export const metadata: Metadata = {
  title: "끝말잇기",
  description: "컴퓨터와 하는 30초 끝말잇기. 두음법칙을 인정하고 소리 없이 진행해요.",
};

export default function WordChainPage() {
  return (
    <GameShell title="끝말잇기" rulesHref="/wordchain/rules">
      <WordChainGame />
    </GameShell>
  );
}
