"use client";

import { useAttendance } from "./attendance";

/**
 * 결과 화면 안에 놓는 한 줄. 오늘 도장을 받았으면 작은 창문의 불이 꺼진다.
 * 결과와 공유 버튼보다 아래에 둔다. 밝은 화면과 밤 화면 모두에서 쓴다.
 */
export function StampLine() {
  const attendance = useAttendance();
  if (!attendance) return <p className="min-h-14" />;
  const { today, dates, monthCount } = attendance;
  const stamped = dates.includes(today);

  return (
    <p className="flex min-h-14 items-center gap-3">
      <svg viewBox="0 0 36 40" aria-hidden="true" className="h-12 w-auto shrink-0">
        <rect width="36" height="40" rx="5" fill="var(--lamp)" />
        <rect x="4" y="4" width="28" height="32" rx="2" fill="#27336f" />
        <path d="M8 36V25h12v11M22 36v-7h6v7" fill="#141c4f" />
        <g className={stamped ? "animate-lights-out" : undefined}>
          <rect x="4" y="4" width="28" height="32" rx="2" fill="#ffe9a8" />
          <path d="M8 36V25h12v11M22 36v-7h6v7" fill="#b57b5a" />
          <path d="M18 4v5M13 13l2-4h6l2 4z" stroke="#1e2550" strokeWidth="1.5" fill="#fff" />
        </g>
        <path d="M18 4v32M4 19h28" stroke="var(--ink)" strokeWidth="2" />
      </svg>
      <span>
        <b className="block font-display text-lg font-normal">
          {stamped ? "오늘 창문 불을 껐어요" : "오늘의 칼퇴가 남아 있어요"}
        </b>
        <span className="text-muted">{monthCount > 0 ? `이번 달 칼퇴 ${monthCount}번` : "끝내면 홈 건물의 오늘 창문이 꺼져요"}</span>
      </span>
    </p>
  );
}
