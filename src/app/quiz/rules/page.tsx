import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "초성·속담 퀴즈 하는 법",
  description: "매일 한 번, 초성 퀴즈와 속담 퀴즈 규칙",
  alternates: { canonical: "/quiz/rules" },
};

export default function QuizRulesPage() {
  return (
    <PolicyPage title="초성·속담 퀴즈 하는 법">
      <p>
        <Link href="/quiz">일일 퀴즈</Link>는 매일 초성 문제 하나와 속담 문제 하나를 냅니다. 문제는 한국 시간 0시에
        바뀝니다.
      </p>

      <h2>규칙</h2>
      <ul>
        <li>초성 문제: 첫소리와 종류를 보고 낱말을 맞힙니다.</li>
        <li>속담 문제: ○로 가린 부분에 들어갈 말을 맞힙니다. 띄어쓰기는 신경 쓰지 않아도 됩니다.</li>
        <li>문제마다 기회는 5번이고, 힌트는 종류와 글자 수입니다.</li>
        <li>글자 수나 초성이 맞지 않는 입력은 기회를 쓰지 않습니다.</li>
        <li>사전에 있는 낱말인지는 검사하지 않습니다.</li>
      </ul>

      <h2>색 표시</h2>
      <ul>
        <li>🟩 글자와 자리가 모두 맞음</li>
        <li>🟨 정답에 있지만 다른 자리</li>
        <li>⬜ 정답에 없음</li>
      </ul>

      <h2>기록과 공유</h2>
      <p>
        진행 상황은 이 브라우저에만 저장합니다. 두 문제를 모두 끝내면 정답 글자가 빠진 이모지 격자를 복사하거나 결과
        카드를 저장할 수 있습니다.
      </p>
      <AdSlot />
    </PolicyPage>
  );
}
