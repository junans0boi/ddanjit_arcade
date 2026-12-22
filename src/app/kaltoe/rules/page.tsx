import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "칼퇴 하는 법",
  description: "부장님 시선을 피해 퇴근하는 퍼즐의 규칙과 등급",
  alternates: { canonical: "/kaltoe/rules" },
};

export default function KaltoeRulesPage() {
  return (
    <PolicyPage title="칼퇴 하는 법" back="/kaltoe">
      <ul>
        <li>내 자리에서 출발해 가방을 챙기고 문으로 나가면 돼요. 상하좌우로 한 칸 움직이거나 가만히 있는 것이 한 걸음이에요.</li>
        <li>부장님은 한 걸음마다 함께 움직여요. 붉은 빗금은 다음 순간 부장님이 보는 칸이에요. 거기로 가면 들켜서 처음부터 다시 해요.</li>
        <li>책상은 길과 시선을 막고, 화분 뒤는 보이지 않아요.</li>
        <li>매일 0시(한국 시간)에 새 판이 나오고, 모두 같은 판을 풀어요.</li>
      </ul>
    </PolicyPage>
  );
}
