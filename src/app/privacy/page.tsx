import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { OPERATOR, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "개인정보처리방침", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <PolicyPage title="개인정보처리방침">
      <p>
        {SITE_NAME}은 로그인·회원가입이 없고, 기능에 필요한 최소한의 정보만 다룹니다. 운영자는 개인 {OPERATOR.name}(
        {OPERATOR.brand}, 법인이 아닌 운영 브랜드)입니다.
      </p>

      <h2>수집하는 항목과 목적</h2>
      <ul>
        <li>점심 룰렛 방: 방 이름, 입력한 메뉴, 작성 시각 — 방 참가자에게 보여 주고 룰렛을 돌리기 위해</li>
        <li>
          IP 주소를 서버 비밀값으로 변환한 값(IP 해시) — 이용 횟수 제한과 악용 방지. IP 주소 원문은 저장하지 않습니다.
        </li>
        <li>방 관리 키와 메뉴 삭제용 토큰의 해시 — 본인 확인</li>
        <li>
          방문 통계: 날짜별 페이지 방문·시작·완료·저장·공유 횟수와 유입 경로 종류 — 서비스 개선. 쿠키나 방문자를
          구별하는 값을 쓰지 않으며 합계만 저장합니다.
        </li>
        <li>문의 메일: 보내신 주소와 내용 — 답변</li>
      </ul>

      <h2>서버에 보내지 않는 정보</h2>
      <ul>
        <li>월급 시계에 입력한 월급·근무 시간은 브라우저에만 저장하며 서버로 보내지 않습니다.</li>
        <li>라이어게임의 참가자 이름, 사다리 도구의 이름, 게임의 답과 기록은 서버로 보내지 않습니다.</li>
      </ul>

      <h2>브라우저에 저장하는 정보</h2>
      <p>
        게임 설정, 퀴즈 진행 상태, 월급 시계 입력값, 방 관리·삭제용 토큰을 이용자의 브라우저 저장소에 둘 수 있습니다.
        브라우저에서 사이트 데이터를 지우면 함께 삭제됩니다.
      </p>

      <h2>보관 기간과 삭제</h2>
      <ul>
        <li>점심 룰렛 방과 그 안의 메뉴: 만든 지 48시간이 지나면 삭제</li>
        <li>이용 횟수 제한 기록: 해당 날짜(한국 시간)가 지난 뒤 정리</li>
        <li>방문 통계: 개인을 알 수 없는 합계이며 서비스를 운영하는 동안</li>
        <li>문의 메일: 처리 후 필요 없어지면 삭제</li>
      </ul>

      <h2>광고와 쿠키</h2>
      <p>
        광고를 게재하는 경우 Google AdSense를 이용합니다. Google을 포함한 제3자 광고 사업자는 쿠키 등을 사용해
        이용자의 이전 방문 기록을 바탕으로 광고를 보여줄 수 있습니다. 맞춤 광고는{" "}
        <a href="https://adssettings.google.com">Google 광고 설정</a>에서 끌 수 있고, 자세한 내용은{" "}
        <a href="https://policies.google.com/technologies/ads">Google의 광고 정책 안내</a>를 참고하세요. 브라우저
        설정에서 쿠키를 거부할 수도 있습니다.
      </p>

      <h2>제3자 제공과 접속 기록</h2>
      <p>
        법령에 따른 요청을 제외하고 저장한 정보를 팔거나 제3자에게 제공하지 않습니다. 위의 광고는 광고 사업자가 직접
        정보를 수집합니다. 서버와 중계 장비의 운영 기록에는 접속 IP 등이 일시적으로 남을 수 있습니다.
      </p>

      <h2>이용자의 요청</h2>
      <p>
        열람·정정·삭제를 원하면 <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>로 알려 주세요.
      </p>

      <h2>변경</h2>
      <p>내용이 바뀌면 이 페이지에 알립니다. 시행일: 2026년 12월 8일</p>
    </PolicyPage>
  );
}
