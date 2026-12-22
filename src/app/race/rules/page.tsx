import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "퇴근 레이스 하는 법",
  description: "이름을 넣고 30초 관전으로 당번을 뽑는 방법",
  alternates: { canonical: "/race/rules" },
};

export default function RaceRulesPage() {
  return (
    <PolicyPage title="퇴근 레이스 하는 법" back="/race">
      <ul>
        <li>2명부터 12명까지 이름을 넣고 꼴찌를 뽑을지 1등을 뽑을지 고르세요.</li>
        <li>20~35초 동안 퇴근길을 달려요. 순위는 끝까지 뒤집혀요.</li>
        <li>뽑힐 사람은 시작할 때 모두 똑같은 확률로 정해요.</li>
        <li>이름은 서버로 보내지 않아요.</li>
      </ul>
    </PolicyPage>
  );
}
