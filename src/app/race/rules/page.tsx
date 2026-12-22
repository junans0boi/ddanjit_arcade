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
      <p>회의록 쓰기, 분리수거, 점심 메뉴 고르기. 아무도 손들지 않을 때 폰 하나를 가운데 놓고 같이 보세요.</p>
      <h2>순서</h2>
      <ul>
        <li>꼴찌를 뽑을지 1등을 뽑을지 고르세요.</li>
        <li>이름을 한 줄에 한 명씩 넣으세요. 쉼표로 나눠도 되고, 2명부터 12명까지 달려요.</li>
        <li>출발을 누르고 30초쯤 구경하세요. 사무실에서 나와 복도, 로비, 거리를 지나요.</li>
        <li>급하면 건너뛰기를 누르세요. 결과는 같아요.</li>
      </ul>
      <h2>길에서 생기는 일</h2>
      <ul>
        <li>메일이 오거나, 우산을 두고 왔거나, 엘리베이터를 놓치면 뒤처져요.</li>
        <li>바퀴 의자나 커피 기운을 타면 치고 나가요.</li>
        <li>정전, 부장님, 빨간불은 모두에게 한꺼번에 와요. 판마다 달라요.</li>
      </ul>
      <h2>공평한가요?</h2>
      <p>
        네. 출발할 때 모두 똑같은 확률로 순위를 먼저 뽑고, 달리기는 그 순위로 끝나게 보여 줘요. 이름, 넣은 차례, 옷 색은 결과와
        상관없어요. 도중에 앞서거나 뒤처지는 것도 결과를 바꾸지 않아요.
      </p>
      <h2>이름</h2>
      <ul>
        <li>여덟 글자까지 보이고, 같은 이름에는 숫자를 붙여요.</li>
        <li>이름은 서버로 보내지 않아요. 최근 명단 셋만 이 브라우저에 남고, 언제든 지울 수 있어요.</li>
      </ul>
      <h2>화면이 어지러우면</h2>
      <p>기기에서 움직임 줄이기를 켜 두면 달리기 대신 순위를 하나씩 보여 줘요.</p>
    </PolicyPage>
  );
}
