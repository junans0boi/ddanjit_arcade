import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { ITEM_IDS, ITEMS } from "@/lib/salary/items";

export const metadata: Metadata = {
  title: "월급 실시간 계산기 사용법",
  description: "월급을 하루·초 단위로 나누어 오늘 번 돈과 퇴근까지 남은 시간을 보여 주는 계산 방법",
  alternates: { canonical: "/salary/rules" },
};

export default function SalaryRulesPage() {
  return (
    <PolicyPage title="월급 실시간 계산기 사용법" back="/salary">
      <p>
        <Link href="/salary">월급 시계</Link>에 월급과 출퇴근 시각을 넣으면 오늘 번 돈이 실시간으로 올라요. 퇴근까지 남은
        시간도 함께 보여요.
      </p>

      <h2>계산 방법</h2>
      <ul>
        <li>하루 몫 = 월급 ÷ 한 달 근무일. 따로 고치지 않으면 21일로 봐요.</li>
        <li>1초에 오르는 금액 = 하루 몫 ÷ 출근부터 퇴근까지의 초</li>
        <li>근무 시간에만 올라요. 점심시간은 따로 빼지 않아요.</li>
        <li>퇴근 시각이 출근 시각보다 이르면 야간 근무로 보고 자정 너머까지 이어서 세요.</li>
        <li>시각은 지금 쓰는 기기의 시계를 따라요.</li>
      </ul>

      <h2>예시</h2>
      <p>월급 300만 원, 한 달 20일, 09:00~18:00이면 하루 몫은 150,000원이고 13:30에는 75,000원이 보여요.</p>

      <h2>쉬는 날</h2>
      <ul>
        <li>처음에는 토요일과 일요일을 쉬는 날로 봐요. “더 정확하게”에서 바꿀 수 있어요.</li>
        <li>공휴일은 자동으로 알지 못해요. 그날은 “오늘은 쉬어요”를 누르세요.</li>
        <li>야간 근무는 출근하는 날을 기준으로 해요. 금요일 밤에 출근하면 토요일 아침까지 이어져요.</li>
      </ul>

      <h2>물건으로 바꾸기</h2>
      <p>
        {ITEM_IDS.map((id) => `${ITEMS[id].name} ${ITEMS[id].price.toLocaleString("ko-KR")}원`).join(", ")}으로 시작해요.
        시세가 아니라 저희가 정한 가정값이에요. 값을 누르면 바꿀 수 있어요.
      </p>

      <h2>입력값 보관</h2>
      <p>
        넣은 값과 계산한 금액은 서버로 보내지 않아요. 입력값은 이 브라우저에만 남고, “입력값 바꾸기”에서 지울 수 있어요.
        공유 글에는 월급을 넣지 않아요. 오늘 번 돈은 직접 고를 때만 들어가요. 이미지도 기기 안에서 만들어요.
      </p>

      <h2>주의</h2>
      <p>
        재미로 보는 참고용 계산이에요. 세금, 4대 보험, 연장·야간 수당 등은 반영하지 않으며 법적·세무적 판단을 대신하지
        않아요.
      </p>
    </PolicyPage>
  );
}
