import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage } from "@/components/PolicyPage";
import { RANKS } from "@/lib/typing/rank";
import { MIN_ACCURACY } from "@/lib/typing/score";

export const metadata: Metadata = {
  title: "한글 타자 속도 측정 방법",
  description: "분당 타수와 정확도를 재는 방법, 타수별 직급 기준",
  alternates: { canonical: "/typing/rules" },
};

export default function TypingRulesPage() {
  return (
    <PolicyPage title="한글 타자 속도 측정 방법" back="/typing">
      <p>
        <Link href="/typing">타자</Link>는 직장에서 볼 법한 문장 세 개를 따라 치고, 내 손가락의 직급을 받는 게임이에요. 한
        판에 1분쯤 걸려요.
      </p>

      <h2>진행</h2>
      <ul>
        <li>문장을 끝까지 똑같이 치면 저절로 다음 문장으로 넘어가요.</li>
        <li>틀린 채로 넘기고 싶으면 Enter나 아래 버튼을 누르세요. 문장의 80%는 쳐야 해요.</li>
        <li>시간은 문장마다 첫 글자를 칠 때부터 재요. 문장을 읽는 시간은 빠져요.</li>
        <li>보스 키를 누르거나 다른 탭을 보는 동안에는 시간이 멈춰요.</li>
        <li>붙여넣기와 자동 입력은 받지 않아요.</li>
      </ul>

      <h2>직급 기준</h2>
      <p>타수와 정확도를 둘 다 넘겨야 그 직급이 돼요. 공식 기준은 아니고 저희가 정한 구간이에요.</p>
      <ul>
        {RANKS.map(({ title, cpm, accuracy }) => (
          <li key={title}>
            {title}: {cpm === 0 ? "여기서 시작" : `분당 ${cpm}타부터`}
            {accuracy > 0 && `, 정확도 ${accuracy}% 이상`}
          </li>
        ))}
      </ul>

      <h2>분당 타수</h2>
      <p>
        맞게 친 글자를 두벌식 자판에서 누르는 자모 수로 세고 1분 기준으로 바꿔요. 예를 들어 “값”은 ㄱ, ㅏ, ㅂ, ㅅ의
        4타예요. 띄어쓰기와 문장 부호는 1타이고 Shift는 세지 않아요. 짧은 문장이라 긴 글을 칠 때보다 높게 나올 수 있고,
        다른 타자 프로그램과 숫자가 다를 수 있어요.
      </p>

      <h2>정확도</h2>
      <p>
        넘길 때의 글이 문장과 몇 글자나 다른지 세요. 치는 도중에 고친 글자는 오타로 남지 않아요. 한 글자를 빠뜨리면 그
        글자만 틀린 것으로 봐요.
      </p>

      <h2>기록</h2>
      <p>
        최고 기록은 이 브라우저에만 남아요. 정확도가 {MIN_ACCURACY}%보다 낮거나 사람이 치기 어려운 속도면 기록하지 않아요.
        공유 주소에는 타수만 실리고, 받은 사람은 그 숫자와 겨뤄요.
      </p>
    </PolicyPage>
  );
}
