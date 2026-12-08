import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { OPERATOR, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "소개", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <PolicyPage title="소개">
      <p>
        {SITE_NAME}은 쉬는 시간에 잠깐 하는 게임, 모임에서 폰 하나로 하는 게임, 직장인 도구를 모은 사이트입니다.
        로그인 없이 이용합니다.
      </p>
      <p>문제와 제시어는 직접 작성합니다. 도구의 계산 결과는 참고용이며 법적·세무적 판단을 대신하지 않습니다.</p>

      <h2>운영자</h2>
      <p>
        개인 {OPERATOR.name}이 운영합니다. {OPERATOR.brand}는 운영 브랜드 이름이며 등록된 법인이 아닙니다.
      </p>
      <ul>
        <li>
          홈페이지: <a href={`https://${OPERATOR.homepage}`}>{OPERATOR.homepage}</a>
        </li>
        <li>
          이메일: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
        </li>
      </ul>

      <h2>비용</h2>
      <p>이용료는 없습니다. 운영을 위해 일부 화면에 광고를 게재할 수 있습니다.</p>
    </PolicyPage>
  );
}
