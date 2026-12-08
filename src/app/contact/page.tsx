import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { OPERATOR } from "@/lib/site";

export const metadata: Metadata = { title: "문의", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <PolicyPage title="문의">
      <p>오류 제보, 불쾌한 내용 신고, 개인정보 삭제 요청, 제안은 아래 메일로 보내 주세요.</p>
      <p>
        <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
      </p>
      <p>점심 룰렛 방의 비공개 관리 링크는 메일에 적지 마세요.</p>
      <p>개인이 운영하므로 답변에 며칠 걸릴 수 있습니다.</p>
    </PolicyPage>
  );
}
