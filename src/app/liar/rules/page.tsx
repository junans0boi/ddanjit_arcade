import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";
import { CATEGORIES } from "@/content/liar/words";
import { MAX_PLAYERS, MIN_PLAYERS, TWO_LIARS_MIN_PLAYERS } from "@/lib/liar/game";

export const metadata: Metadata = {
  title: "라이어게임 규칙과 제시어",
  description: "라이어게임 규칙, 폰 하나로 하는 법, 바보 라이어·라이어 2명 변형 규칙, 제시어 카테고리 안내.",
  alternates: { canonical: "/liar/rules" },
};

const total = CATEGORIES.reduce((sum, category) => sum + category.words.length, 0);

export default function LiarRulesPage() {
  return (
    <PolicyPage title="라이어게임 규칙과 제시어" back="/liar">
      <p>
        라이어게임은 한 사람만 제시어를 모른 채 아는 척하고, 나머지는 말 속에서 그 사람을 찾아내는 대화 게임입니다.{" "}
        {MIN_PLAYERS}명에서 {MAX_PLAYERS}명까지, 폰 하나로 할 수 있습니다.
      </p>
      <p>
        <Link href="/liar">라이어게임 시작하기</Link>
      </p>

      <h2>규칙</h2>
      <ul>
        <li>모두가 카테고리를 압니다. 시민은 같은 제시어를 받고, 라이어는 “당신은 라이어”라는 안내만 받습니다.</li>
        <li>돌아가며 제시어를 한 마디로 설명합니다. 너무 자세하면 라이어가 눈치채고, 너무 흐리면 라이어로 의심받습니다.</li>
        <li>토론 뒤 하나, 둘, 셋에 동시에 한 사람을 가리킵니다. 가장 많이 지목된 사람이 결과입니다.</li>
        <li>라이어를 지목하지 못하면 라이어가 이깁니다. 의견이 갈려 정하지 못해도 라이어의 승리입니다.</li>
        <li>
          “라이어 역전”을 켜면, 지목된 라이어가 제시어를 말로 맞힐 때 라이어가 이깁니다. 끄면 지목하는 순간 시민이
          이깁니다.
        </li>
      </ul>

      <h2>하는 법</h2>
      <ul>
        <li>인원과 이름을 정합니다. 이름은 10자까지이고, 비워 두면 “참가자 1”처럼 부릅니다.</li>
        <li>카테고리(또는 랜덤), 변형 규칙, 토론 시간 3분·5분을 고릅니다.</li>
        <li>폰을 돌립니다. 자기 이름을 누른 뒤 버튼을 누르고 있는 동안에만 카드가 보입니다. 손을 떼면 바로 가려집니다.</li>
        <li>모두 확인하면 토론 타이머가 시작됩니다. 소리는 나지 않으니 화면을 가운데 두세요.</li>
        <li>현실에서 지목한 결과를 앱에 입력하면 라이어와 제시어가 공개됩니다.</li>
        <li>“한 판 더”를 누르면 같은 인원과 설정으로 바로 다음 판을 시작합니다.</li>
        <li>새로고침하면 진행 중인 판은 사라지고 설정만 남습니다.</li>
      </ul>

      <h2>변형 규칙</h2>
      <p>
        <strong>바보 라이어.</strong> 라이어에게 안내 대신 같은 카테고리의 다른 제시어를 줍니다. 카드 모양이 시민과
        같아서 자기가 라이어인 줄 모릅니다. 다른 사람들의 설명이 어딘가 어긋난다고 느끼는 순간이 재미있습니다. 역전
        기회에서는 시민의 제시어를 맞혀야 합니다.
      </p>
      <p>
        <strong>라이어 2명.</strong> {TWO_LIARS_MIN_PLAYERS}명 이상에서 켤 수 있습니다. 두 라이어는 서로가 누구인지
        모릅니다. 시민은 두 명을 지목해야 하고 둘 다 맞혀야 이깁니다. 역전 기회에서는 둘 중 한 명만 맞혀도 라이어가
        이깁니다.
      </p>
      <p>바보 라이어와 함께 켜면 두 라이어는 같은 다른 제시어를 받습니다.</p>

      <h2>설명 요령</h2>
      <ul>
        <li>시민: 아는 사람끼리만 통할 만큼만 말하세요. “빨갛다”보다 “할머니 댁이 생각난다” 같은 말이 안전합니다.</li>
        <li>라이어: 앞사람의 말에서 공통점을 찾고, 카테고리에서 두루 맞는 말을 고르세요. 순서가 뒤일수록 유리합니다.</li>
      </ul>

      <h2>제시어</h2>
      <p>
        제시어는 직접 작성한 {total}개로, 카테고리 {CATEGORIES.length}개 중에서 고릅니다. 랜덤을 고르면 판마다
        카테고리가 새로 정해집니다. 한 번 나온 낱말은 같은 방문 동안 되도록 다시 나오지 않습니다.
      </p>
      <ul>
        {CATEGORIES.map((category) => (
          <li key={category.id}>
            <strong>{category.label}</strong> ({category.words.length}개): {category.words.slice(0, 5).join(", ")} 등
          </li>
        ))}
      </ul>

      <AdSlot />
    </PolicyPage>
  );
}
