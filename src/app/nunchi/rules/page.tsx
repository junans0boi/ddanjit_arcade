import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { MIN_VOTERS } from "@/lib/nunchi/nunchi";

export const metadata: Metadata = {
  title: "눈치 하는 법",
  description: "하루 한 질문에 답하고 다수의 답을 맞히는 방법",
  alternates: { canonical: "/nunchi/rules" },
};

export default function NunchiRulesPage() {
  return (
    <PolicyPage title="눈치 하는 법" back="/nunchi">
      <h2>두 번만 고르면 끝나요</h2>
      <ul>
        <li>하루에 질문이 하나 나와요. 정답은 없으니 마음 가는 쪽을 고르세요.</li>
        <li>이어서 다른 사람들이 뭘 더 많이 골랐을지 맞혀 보세요. 내 답과 달라도 괜찮아요.</li>
        <li>예측까지 고르면 바꿀 수 없어요. 그 전에는 내 답을 다시 고를 수 있어요.</li>
      </ul>

      <h2>결과는 다음 날 0시에</h2>
      <ul>
        <li>한국 시간 0시에 새 질문이 나오고 전날 결과가 열려요.</li>
        <li>답한 사람이 {MIN_VOTERS}명보다 적은 날은 비율을 보여 주지 않아요. 몇 명의 답을 다수라고 부를 수는 없으니까요.</li>
        <li>정확히 반반으로 갈린 날과 비율을 내지 않은 날은 예측 기록에 넣지 않아요.</li>
        <li>어제 질문을 지나쳤다면 오늘 답한 뒤에 어제 다수가 어느 쪽이었는지 맞혀 볼 수 있어요. 이미 끝난 질문이라 집계와 예측 기록에는 넣지 않아요.</li>
        <li>며칠 만에 와도 그동안 답했던 질문의 결과를 볼 수 있어요.</li>
      </ul>

      <h2>무엇을 남기나요</h2>
      <ul>
        <li>답은 날짜와 선택, 예측별 개수로만 쌓여요. 누가 무엇을 골랐는지는 남기지 않아요.</li>
        <li>내 답과 예측 기록은 지금 쓰는 브라우저에만 있어요. 브라우저 기록을 지우면 함께 사라져요.</li>
        <li>같은 사람이 여러 기기로 답하는 것까지 막지는 못해요. 재미로 보는 집계예요.</li>
      </ul>
    </PolicyPage>
  );
}
