import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";
import { CATEGORIES } from "@/content/liar/words";
import { MAX_PLAYERS, MIN_PLAYERS, RECENT_MAX, TWO_LIARS_MIN_PLAYERS } from "@/lib/liar/game";

export const metadata: Metadata = {
  title: "라이어게임 규칙과 제시어",
  description: "라이어게임 규칙, 폰 하나로 하는 법, 바보 라이어·라이어 2명 규칙, 제시어 카테고리 안내.",
  alternates: { canonical: "/liar/rules" },
};

const total = CATEGORIES.reduce((sum, category) => sum + category.words.length, 0);

export default function LiarRulesPage() {
  return (
    <PolicyPage title="라이어게임 규칙과 제시어" back="/liar">
      <p>
        한 사람만 제시어를 모른 채 아는 척하고, 나머지는 말 속에서 그 사람을 찾는 게임이에요. {MIN_PLAYERS}명에서{" "}
        {MAX_PLAYERS}명까지, 폰 하나로 할 수 있어요.
      </p>
      <p>
        <Link href="/liar">라이어게임 시작하기</Link>
      </p>

      <h2>하는 법</h2>
      <ul>
        <li>인원만 고르고 시작하면 돼요. 이름을 쓰지 않으면 폰을 받은 순서대로 1번, 2번이라고 불러요.</li>
        <li>폰을 한 명씩 돌려요. 버튼을 꾹 누르고 있는 동안에만 카드가 보이고, 손을 떼면 바로 가려져요.</li>
        <li>마지막 사람이 손을 떼면 토론 시간이 흘러요. 폰을 가운데 놓고, 화면에 나온 사람부터 한 마디씩 설명해요.</li>
        <li>제시어를 잊었으면 “내 카드 다시 보기”를 눌러요.</li>
        <li>하나, 둘, 셋에 라이어 같은 사람을 동시에 가리켜요. 가장 많이 지목된 사람을 폰에 입력하면 정체가 나와요.</li>
      </ul>

      <h2>이기는 법</h2>
      <ul>
        <li>시민은 모두 같은 제시어를 받고, 라이어는 자기가 라이어라는 것만 알아요. 카테고리는 모두 알아요.</li>
        <li>라이어를 지목하지 못하거나 의견이 갈려 정하지 못하면 라이어가 이겨요.</li>
        <li>라이어를 지목해도 끝이 아니에요. 라이어가 제시어를 말로 맞히면 역전이에요. 이 규칙은 끌 수 있어요.</li>
      </ul>

      <h2>다른 규칙</h2>
      <p>
        <strong>바보 라이어.</strong> 라이어에게도 비슷한 다른 제시어를 줘요. 카드 모양이 시민과 같아서 자기가 라이어인 줄
        몰라요. 역전하려면 시민의 제시어를 맞혀야 해요.
      </p>
      <p>
        <strong>라이어 2명.</strong> {TWO_LIARS_MIN_PLAYERS}명부터 켤 수 있어요. 두 라이어는 서로가 누구인지 몰라요. 시민은
        둘 다 지목해야 이기고, 역전 기회에서는 둘 중 한 명만 맞혀도 라이어가 이겨요. 바보 라이어와 함께 켜면 두 라이어가
        같은 제시어를 받아요.
      </p>

      <h2>설명 요령</h2>
      <ul>
        <li>시민은 아는 사람끼리만 통할 만큼만 말해요. “빨갛다”보다 “할머니 댁이 생각난다”가 안전해요.</li>
        <li>라이어는 앞사람 말에서 공통점을 찾고, 카테고리에 두루 맞는 말을 골라요.</li>
      </ul>

      <h2>알아 두세요</h2>
      <ul>
        <li>소리는 나지 않아요. 토론하는 동안에는 되도록 화면이 꺼지지 않게 해요.</li>
        <li>화면을 닫거나 다른 앱으로 가면 토론 시간이 멈춰요.</li>
        <li>새로고침하면 하던 판은 사라져요. 이름과 설정, 최근에 나온 제시어는 이 브라우저에만 남아요.</li>
      </ul>

      <h2>제시어</h2>
      <p>
        직접 쓴 제시어 {total.toLocaleString("ko-KR")}개가 카테고리 {CATEGORIES.length}개에 나뉘어 있어요. 따로 고르지
        않으면 판마다 카테고리를 새로 뽑아요. 최근에 나온 {RECENT_MAX}개는 피해서 골라요.
      </p>
      <ul>
        {CATEGORIES.map((category) => (
          <li key={category.id}>
            <strong>{category.label}</strong> {category.words.length}개:{" "}
            {category.groups
              .slice(0, 4)
              .map((words) => words[0])
              .join(", ")}{" "}
            등
          </li>
        ))}
      </ul>

      <AdSlot />
    </PolicyPage>
  );
}
