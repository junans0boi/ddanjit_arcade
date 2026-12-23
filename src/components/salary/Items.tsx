"use client";

import { useState } from "react";
import { type Choice, countOf, fillOf, ITEM_IDS, ITEMS, MAX_PRICE, priceOf } from "@/lib/salary/items";
import { ItemIcon } from "./ItemIcon";

/** 번 돈을 물건으로. 값은 가정값이고 바로 바꿀 수 있다. */
export function Items({
  earned,
  choice,
  hidden = false,
  onChange,
}: {
  earned: number;
  choice: Choice;
  /** 개수에 물건값을 곱하면 번 돈이 나오므로 금액을 가리면 개수도 가린다. */
  hidden?: boolean;
  onChange: (next: Choice) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const { name, unit } = ITEMS[choice.item];
  const price = priceOf(choice);

  function save() {
    const value = Number(draft);
    if (value > 0 && value <= MAX_PRICE) onChange({ ...choice, prices: { ...choice.prices, [choice.item]: value } });
    setDraft(null);
  }

  return (
    <section aria-label="물건으로 바꾸면" className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <ItemIcon item={choice.item} fill={hidden ? 0 : fillOf(earned, price)} className="size-14 shrink-0" />
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight tabular-nums">
            {name} {hidden ? <span aria-label="가림">●.●</span> : countOf(earned, price)}
            {unit}
          </p>
          {draft === null ? (
            <button
              type="button"
              onClick={() => setDraft(String(price))}
              className="-my-1.5 min-h-11 cursor-pointer text-left text-sm text-muted underline underline-offset-4"
            >
              한 {unit}에 {price.toLocaleString("ko-KR")}원 · 바꾸기
            </button>
          ) : (
            <span className="flex items-center gap-2">
              <input
                className="field w-28 text-right"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                aria-label={`${name} 한 ${unit} 값(원)`}
                value={draft}
                onFocus={(event) => event.target.select()}
                onChange={(event) => setDraft(event.target.value.replace(/\D/g, "").slice(0, 7))}
                onKeyDown={(event) => event.key === "Enter" && save()}
              />
              원
              <button type="button" className="btn-secondary w-auto shrink-0" onClick={save}>
                저장
              </button>
            </span>
          )}
        </div>
      </div>
      <div role="group" aria-label="물건 고르기" className="grid grid-cols-4 gap-1.5">
        {ITEM_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === choice.item}
            onClick={() => {
              setDraft(null);
              onChange({ ...choice, item: id });
            }}
            className="min-h-11 cursor-pointer rounded-xl border-2 border-line px-1 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {ITEMS[id].name}
          </button>
        ))}
      </div>
    </section>
  );
}
