import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";
import { AS_OF, PLAYERS } from "@/content/players/players";

export const metadata: Metadata = {
  title: "선수 이름 맞추기 규칙과 데이터 출처",
  description: "힌트로 축구 선수를 맞히는 게임의 규칙, 데이터 출처와 기준일.",
};

export default function PlayersRulesPage() {
  return (
    <PolicyPage title="선수 이름 맞추기 규칙">
      <p>
        <Link href="/players">선수 이름 맞추기 하러 가기</Link>
      </p>

      <h2>하는 법</h2>
      <ul>
        <li>처음에는 국적 한 줄만 열려 있습니다.</li>
        <li>이름을 입력해 틀리거나 「힌트 하나 더」를 누르면 다음 줄이 열리고 기회가 하나 줄어듭니다.</li>
        <li>힌트는 국적, 포지션, 나이, 소속팀, 이름 첫 글자 순서로 열립니다.</li>
        <li>다섯 번 안에 맞히면 성공입니다.</li>
      </ul>

      <h2>이름 입력</h2>
      <p>
        입력 칸에 몇 글자를 치면 나오는 목록에서 고를 수 있습니다. 띄어쓰기는 상관없고, 성만 써도 해당하는 선수가 한 명이면
        인정합니다. 목록에 없는 이름은 기회를 쓰지 않습니다. 국적, 포지션, 나이, 소속팀이 모두 같은 선수를 말하면 정답으로
        칩니다.
      </p>

      <h2>결과 공유</h2>
      <p>🟩 정답, 🟥 오답, ⬜ 힌트만 연 차례입니다. 복사한 결과에는 선수 이름이 들어가지 않습니다.</p>

      <h2>변형 규칙</h2>
      <p>여럿이 할 때는 한 사람이 화면을 보고 힌트를 읽어 주고, 나머지가 먼저 맞히기를 겨뤄도 좋습니다.</p>

      <h2>데이터 출처와 기준일</h2>
      <p>
        선수 {PLAYERS.length}명의 정보는{" "}
        <a href="https://www.wikidata.org/wiki/Wikidata:Licensing" rel="noreferrer" target="_blank">
          Wikidata(CC0)
        </a>
        에서 가져왔고 {AS_OF} 기준입니다. 나이도 이 날짜의 만 나이입니다. 이적이나 임대 때문에 지금과 다를 수 있고, 원본에
        잘못이 있을 수 있습니다. 선수 사진, 구단 로고는 쓰지 않습니다. 틀린 정보는 <Link href="/contact">문의</Link>로
        알려 주세요.
      </p>

      <AdSlot />
    </PolicyPage>
  );
}
