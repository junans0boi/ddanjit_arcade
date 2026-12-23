"use client";

import { useState } from "react";
import { ShareActions } from "@/components/ShareActions";
import type { Earnings } from "@/lib/salary/earnings";
import { maskShareText, shareOf } from "@/lib/salary/message";

/** 연 순간의 값으로 글을 만든다. 금액은 고른 사람만 싣는다. */
export function SharePanel({
  earnings,
  hidden = false,
  onClose,
}: {
  earnings: Earnings;
  /** 금액을 가린 동안에는 미리 보는 글에서도 가린다. 보내는 글은 고른 대로다. */
  hidden?: boolean;
  onClose: () => void;
}) {
  const [withAmount, setWithAmount] = useState(false);
  const { text, card } = shareOf(earnings, withAmount);

  return (
    <section aria-label="공유하기" className="flex flex-col gap-3">
      <p className="card whitespace-pre-line">{hidden ? maskShareText(text, earnings) : text}</p>
      {earnings.earned > 0 && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-6 shrink-0 accent-ink"
            checked={withAmount}
            onChange={(event) => setWithAmount(event.target.checked)}
          />
          <span>
            오늘 번 돈도 넣기
            <span className="block text-sm text-muted">
              받는 사람이 월급을 어림할 수 있어요.{hidden && withAmount && " 보내는 글에는 금액이 그대로 들어가요. 가린 동안에는 이미지 저장을 숨겨요."}
            </span>
          </span>
        </label>
      )}
      {/* 이미지 미리보기는 금액을 화면에 크게 띄운다. 가린 동안에는 내놓지 않는다. */}
      <ShareActions slug="salary" text={text} url="/salary" card={hidden && withAmount ? undefined : card} />
      <button type="button" className="btn-secondary -mt-3" onClick={onClose}>
        공유 접기
      </button>
    </section>
  );
}
