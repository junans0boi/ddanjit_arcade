import type { Metadata } from "next";
import { OPEN_GRAPH } from "@/lib/site";
import { TypingGame } from "@/components/typing/TypingGame";
import { typingPreview } from "@/lib/share/challenge";
import { MAX_CPM } from "@/lib/typing/score";

const DESCRIPTION = "직장인 문장 세 개를 따라 치면 분당 타수와 정확도로 내 손가락의 직급을 알려 드려요.";

/** 도전 링크면 단톡방 미리보기에 상대 타수가 보이게 한다. */
export async function generateMetadata({ searchParams }: PageProps<"/typing">): Promise<Metadata> {
  const preview = typingPreview(await searchParams, MAX_CPM);
  return {
    title: "타자 속도 테스트",
    description: DESCRIPTION,
    alternates: { canonical: "/typing" },
    openGraph: { ...OPEN_GRAPH, ...(preview ?? { title: "타자: 내 손가락의 직급은?", description: DESCRIPTION }) },
  };
}

export default function TypingPage() {
  return <TypingGame />;
}
