import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { OPERATOR, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "소개", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <PolicyPage title="소개">
      <p>
        {SITE_NAME}은 직장인이 웃을 만한 소재로 만든 무료 웹 오락실이에요. 매일 새로 나오는 판 하나, 모임에서 폰 하나로
        하는 게임, 잠깐 하는 게임이 있어요. 로그인은 없고 소리도 나지 않아요.
      </p>
      <p>
        홈의 건물은 이번 달 달력이에요. 창문 하나가 하루이고, 오늘의 게임을 끝낸 날은 불이 꺼져요. 기록은 이 브라우저에만
        남아요.
      </p>
      <p>문제와 제시어는 직접 써요. 월급 시계의 계산은 참고용이며 법적·세무적 판단을 대신하지 않아요.</p>

      <h2>운영자</h2>
      <p>
        개인 {OPERATOR.name}이 운영해요. {OPERATOR.brand}는 운영 브랜드 이름이며 등록된 법인이 아니에요.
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
      <p>이용료와 결제가 없어요. 지금은 광고도 없어요.</p>
    </PolicyPage>
  );
}
