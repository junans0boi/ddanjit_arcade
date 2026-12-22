"use client";

import { DISGUISE_KEY, DISGUISE_TITLE, parseDisguise } from "@/lib/boss/disguise";
import { useStored } from "@/lib/storage";

/** 보스 키 안내와 탭 제목 위장 옵션 */
export function BossSettings() {
  const [disguise, setDisguise] = useStored(DISGUISE_KEY, parseDisguise, false);

  return (
    <section aria-labelledby="boss-settings">
      <h2 id="boss-settings" className="font-display text-xl">
        보스 키
      </h2>
      <p className="mt-1 text-muted">
        <kbd className="rounded-md border-2 border-line px-1.5 text-sm text-fg">Esc</kbd>를 누르거나 화면 모서리를 빠르게
        세 번 두드리면 평범한 표가 나와요. 게임은 멈추고, 한 번 더 하면 돌아와요.
      </p>
      <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-ink"
          checked={disguise}
          onChange={(event) => setDisguise(event.target.checked)}
        />
        표가 보일 때 탭 제목도 &ldquo;{DISGUISE_TITLE}&rdquo;로 바꾸기
      </label>
    </section>
  );
}
