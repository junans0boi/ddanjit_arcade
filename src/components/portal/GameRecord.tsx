"use client";

import { useQuest } from "@/components/quest/questStore";
import { recordLabel } from "./look";

/** 목록 오른쪽의 내 기록. 이 브라우저에 저장된 것만 보인다. */
export function GameRecord({ slug }: { slug: string }) {
  const quest = useQuest();
  const shown = recordLabel(slug, quest?.records[slug]);
  if (!shown) return null;
  return (
    <span className="ml-auto shrink-0 text-right text-xs font-bold text-text-muted lg:ml-0 lg:text-left">
      {shown.label}
      <strong className="block text-lg font-black text-text-primary lg:inline lg:pl-1.5 lg:text-sm">
        {shown.value}
      </strong>
    </span>
  );
}
