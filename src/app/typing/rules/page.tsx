import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "한글 타자 속도 측정 방법",
  description: "분당 타수와 정확도를 재는 방법",
  alternates: { canonical: "/typing/rules" },
};

export default function TypingRulesPage() {
  return (
    <PolicyPage title="한글 타자 속도 측정 방법" back="/typing">
      <p>
        <Link href="/typing">타자 속도 테스트</Link>는 직접 쓴 한글 문장 5개를 따라 치는 방식입니다.
      </p>

      <h2>진행</h2>
      <ul>
        <li>문장을 보고 그대로 입력한 뒤 Enter 또는 버튼으로 넘깁니다.</li>
        <li>시간은 문장마다 첫 글자를 칠 때부터 넘길 때까지 잽니다. 문장을 읽는 시간은 빠집니다.</li>
        <li>붙여넣기와 끌어다 놓기는 막혀 있습니다.</li>
      </ul>

      <h2>분당 타수</h2>
      <p>
        맞게 친 글자를 두벌식 자판에서 누르는 자모 수로 세고 1분 기준으로 바꿉니다. 예를 들어 “값”은 ㄱ, ㅏ, ㅂ, ㅅ의
        4타입니다. 띄어쓰기와 문장 부호는 1타이고 Shift는 세지 않습니다. 다른 타자 프로그램과 수치가 다를 수 있습니다.
      </p>

      <h2>정확도</h2>
      <p>
        넘길 때의 글을 문장과 같은 자리끼리 비교합니다. 고친 글자는 오타로 남지 않습니다. 한 글자를 빠뜨리면 그 뒤
        글자가 모두 밀려 틀린 것으로 셉니다. 조합 중인 한글은 화면에서 오타로 표시하지 않습니다.
      </p>
      <AdSlot />
    </PolicyPage>
  );
}
