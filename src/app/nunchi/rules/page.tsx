import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "눈치 하는 법",
  description: "하루 한 질문에 답하고 다수의 답을 맞히는 방법",
  alternates: { canonical: "/nunchi/rules" },
};

export default function NunchiRulesPage() {
  return (
    <PolicyPage title="눈치 하는 법" back="/nunchi">
      <ul>
        <li>하루에 질문이 하나 나와요. 정답은 없으니 마음 가는 쪽을 고르세요.</li>
        <li>이어서 다른 사람들이 뭘 더 많이 골랐을지 맞혀 보세요.</li>
        <li>결과는 다음 날 0시(한국 시간)에 나와요. 참여한 사람이 30명보다 적으면 비율을 보여 주지 않아요.</li>
        <li>누가 무엇을 골랐는지는 남기지 않고 개수만 세요.</li>
      </ul>
    </PolicyPage>
  );
}
