import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { OPERATOR } from "@/lib/site";

export const metadata: Metadata = { title: "문의", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <PolicyPage title="문의">
      <p>오류 제보, 제안, 개인정보 문의는 아래 메일로 보내 주세요.</p>
      <p>
        <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
      </p>
      <p>개인이 운영하므로 답변에 며칠 걸릴 수 있어요.</p>
    </PolicyPage>
  );
}
