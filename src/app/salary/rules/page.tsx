import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "월급 실시간 계산기 사용법",
  description: "월급을 하루·초 단위로 나누어 오늘 번 돈을 보여 주는 계산 방법",
  alternates: { canonical: "/salary/rules" },
};

export default function SalaryRulesPage() {
  return (
    <PolicyPage title="월급 실시간 계산기 사용법" back="/salary">
      <p>
        <Link href="/salary">월급 시계</Link>는 월급, 출근·퇴근 시각, 한 달 근무일을 넣으면 오늘 일하며 번 돈을 초
        단위로 보여 줍니다.
      </p>

      <h2>계산 방법</h2>
      <ul>
        <li>하루 몫 = 월급 ÷ 한 달 근무일</li>
        <li>1초에 오르는 금액 = 하루 몫 ÷ 출근부터 퇴근까지의 초</li>
        <li>근무 시간 중에만 올라갑니다. 점심시간은 따로 빼지 않습니다.</li>
        <li>퇴근 시각이 출근 시각보다 이르면 야간 근무로 보고 자정 너머까지 계산합니다.</li>
        <li>요일과 휴일은 확인하지 않습니다. 쉬는 날에 열어도 근무일처럼 계산합니다.</li>
        <li>시각은 지금 쓰는 기기의 시계를 따릅니다.</li>
      </ul>

      <h2>예시</h2>
      <p>
        월급 3,000,000원, 한 달 20일, 09:00~18:00이면 하루 몫은 150,000원이고, 13:30에는 75,000원으로 보입니다.
      </p>

      <h2>입력값 보관</h2>
      <p>
        입력값은 이 브라우저의 저장소에만 남고 서버로 보내지 않습니다. 카드 이미지도 기기 안에서 만듭니다. 화면의
        “저장한 값 지우기”로 지울 수 있습니다.
      </p>

      <h2>주의</h2>
      <p>
        참고용 계산입니다. 세금, 4대 보험, 연장·야간 수당 등은 반영하지 않으며 법적·세무적 판단을 대신하지 않습니다.
      </p>
      <AdSlot />
    </PolicyPage>
  );
}
