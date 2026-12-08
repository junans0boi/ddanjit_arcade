import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";
import { FILLER, MAX_PLAYERS, MIN_PLAYERS, NAME_MAX_LENGTH, RESULT_MAX_LENGTH } from "@/lib/ladder/ladder";

export const metadata: Metadata = {
  title: "사다리·룰렛 내기 하는 법",
  description: "이름과 결과를 적는 방법, 사다리와 룰렛의 뽑는 방식을 안내합니다.",
  alternates: { canonical: "/ladder/rules" },
};

export default function LadderRulesPage() {
  return (
    <PolicyPage title="사다리·룰렛 내기 하는 법">
      <p>
        <Link href="/ladder">사다리·룰렛 하러 가기</Link>
      </p>

      <h2>준비</h2>
      <ul>
        <li>
          이름을 {MIN_PLAYERS}명부터 {MAX_PLAYERS}명까지, 한 줄에 하나씩이나 쉼표로 나눠 적어요. 한 이름은{" "}
          {NAME_MAX_LENGTH}자까지예요.
        </li>
        <li>
          결과를 적어요(한 개에 {RESULT_MAX_LENGTH}자까지). 예: 커피 사기, 회의실 정리. 결과가 사람보다 적으면 남는
          사람은 ‘{FILLER}’예요.
        </li>
      </ul>

      <h2>사다리</h2>
      <p>
        이름을 누르면 그 사람의 길과 도착한 결과가 열려요. ‘모두 열기’로 한 번에 볼 수도 있어요. 한 사람은 한 곳에만
        도착하고, 두 사람이 같은 곳에 도착하지 않아요.
      </p>

      <h2>룰렛</h2>
      <p>적은 결과마다 한 번씩 원판을 돌려요. 뽑힌 사람은 다음 원판에서 빠져요.</p>

      <h2>공정성과 저장</h2>
      <ul>
        <li>시작할 때마다 브라우저의 난수로 새로 섞고, 모든 짝이 나올 확률이 같아요.</li>
        <li>뽑기는 모두 이 기기에서 해요. 이름과 결과는 서버로 보내지 않아요.</li>
        <li>마지막에 적은 이름과 결과는 다음에 쓰도록 이 브라우저에만 저장해요.</li>
      </ul>
      <AdSlot />
    </PolicyPage>
  );
}
