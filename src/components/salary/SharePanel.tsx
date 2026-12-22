"use client";

import { useState } from "react";
import { ShareActions } from "@/components/ShareActions";
import type { Earnings } from "@/lib/salary/earnings";
import { shareOf } from "@/lib/salary/message";

/** 연 순간의 값으로 글을 만든다. 금액은 고른 사람만 싣는다. */
export function SharePanel({ earnings, onClose }: { earnings: Earnings; onClose: () => void }) {
  const [withAmount, setWithAmount] = useState(false);
  const { text, card } = shareOf(earnings, withAmount);

  return (
    <section aria-label="공유하기" className="flex flex-col gap-3">
      <p className="card whitespace-pre-line">{text}</p>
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
            <span className="block text-sm text-muted">받는 사람이 월급을 어림할 수 있어요.</span>
          </span>
        </label>
      )}
      <ShareActions slug="salary" text={text} url="/salary" card={card} />
      <button type="button" className="btn-secondary -mt-3" onClick={onClose}>
        공유 접기
      </button>
    </section>
  );
}
