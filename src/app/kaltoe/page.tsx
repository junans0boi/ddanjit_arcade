import type { Metadata } from "next";
import { OPEN_GRAPH } from "@/lib/site";
import { KaltoeGame } from "@/components/kaltoe/KaltoeGame";
import { kaltoePreview } from "@/lib/share/challenge";

const DESCRIPTION = "부장님 시선을 피해 가방을 챙겨 퇴근하는 하루 한 판 퍼즐. 매일 0시에 새 판이 나와요.";

/** 도전 링크면 단톡방 미리보기에 상대 기록이 보이게 한다. */
export async function generateMetadata({ searchParams }: PageProps<"/kaltoe">): Promise<Metadata> {
  const preview = kaltoePreview(await searchParams);
  return {
    title: "칼퇴",
    description: DESCRIPTION,
    alternates: { canonical: "/kaltoe" },
    openGraph: { ...OPEN_GRAPH, ...(preview ?? { title: "칼퇴: 부장님 몰래 퇴근하기", description: DESCRIPTION }) },
  };
}

export default function KaltoePage() {
  return <KaltoeGame />;
}
