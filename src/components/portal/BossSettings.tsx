"use client";

import { useSyncExternalStore } from "react";
import { DISGUISE_TITLE, disguiseEnabled, setDisguiseEnabled, subscribeDisguise } from "@/lib/portal/disguise";

/** 보스 키 안내와 탭 제목 위장 옵션 */
export function BossSettings() {
  const disguise = useSyncExternalStore(subscribeDisguise, disguiseEnabled, () => false);

  return (
    <section aria-labelledby="boss-settings" className="card flex flex-col gap-2 text-sm">
      <h2 id="boss-settings" className="text-base font-extrabold">
        보스 키
      </h2>
      <p className="text-text-muted">
        Esc를 누르거나 화면 모서리를 빠르게 세 번 두드리면 평범한 표 화면으로 바뀝니다. 같은 동작으로 돌아옵니다.
      </p>
      <label className="flex min-h-11 cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="size-5 accent-accent"
          checked={disguise}
          onChange={(event) => setDisguiseEnabled(event.target.checked)}
        />
        표 화면일 때 탭 제목을 &ldquo;{DISGUISE_TITLE}&rdquo;로 바꾸기
      </label>
      <p className="text-text-muted">모든 게임은 소리 없이 동작합니다.</p>
    </section>
  );
}
