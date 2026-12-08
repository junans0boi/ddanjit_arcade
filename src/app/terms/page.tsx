import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { OPERATOR, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "이용약관", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <PolicyPage title="이용약관">
      <h2>1. 서비스</h2>
      <p>
        {SITE_NAME}은 개인 {OPERATOR.name}({OPERATOR.brand}, 법인이 아닌 운영 브랜드)이 무료로 제공하는 오락·도구
        서비스입니다. 이용하면 이 약관에 동의한 것으로 봅니다.
      </p>

      <h2>2. 결과의 성격</h2>
      <p>
        게임 결과는 재미를 위한 것입니다. 월급 시계 같은 도구의 계산은 참고용이며 법적·세무적 판단을 대신하지 않습니다.
      </p>

      <h2>3. 금지하는 행위</h2>
      <ul>
        <li>욕설, 비방, 혐오, 음란한 내용이나 특정인을 괴롭히는 내용 입력</li>
        <li>다른 사람의 개인정보를 동의 없이 적는 행위</li>
        <li>광고·홍보 목적의 입력, 자동화 도구를 이용한 대량 요청이나 제한 우회</li>
        <li>서비스의 정상적인 운영을 방해하는 행위, 법령을 어기는 행위</li>
      </ul>

      <h2>4. 점심 룰렛 방</h2>
      <ul>
        <li>방 링크를 아는 사람은 누구나 메뉴를 보고 입력할 수 있습니다.</li>
        <li>방은 만든 지 48시간 뒤 삭제되며 복구할 수 없습니다.</li>
        <li>관리 링크를 아는 사람은 누구나 방을 관리할 수 있습니다. 잃어버리면 다시 발급할 수 없습니다.</li>
        <li>운영자는 약관을 어긴 내용을 알리지 않고 삭제할 수 있습니다.</li>
      </ul>

      <h2>5. 변경, 중단, 책임</h2>
      <p>
        서비스는 사정에 따라 바뀌거나 중단될 수 있습니다. 무료로 제공하는 서비스이므로, 운영자의 고의나 중대한 과실이
        없는 한 법령이 허용하는 범위에서 이용 중 생긴 손해에 책임지지 않습니다.
      </p>

      <h2>6. 권리</h2>
      <p>
        사이트의 문구와 디자인의 권리는 운영자에게 있습니다. 직접 저장한 결과 카드는 개인적인 공유에 자유롭게 쓸 수
        있습니다.
      </p>

      <h2>7. 문의</h2>
      <p>
        <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
      </p>
      <p>시행일: 2026년 12월 8일</p>
    </PolicyPage>
  );
}
