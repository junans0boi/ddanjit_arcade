"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { track } from "@/lib/analytics/track";
import { callApi, saveKey } from "@/lib/lunch/client";
import { DEFAULT_ROOM_NAME, ROOM_NAME_MAX_LENGTH } from "@/lib/lunch/rules";

export function CreateRoom() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { roomId, adminKey } = await callApi<{ roomId: string; adminKey: string }>("", {
        method: "POST",
        body: { name },
      });
      track("start", "lunch");
      if (saveKey(roomId, adminKey)) router.push(`/lunch/${roomId}`);
      // 저장이 막힌 브라우저는 관리 키를 주소에 남겨야 잃지 않는다.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 주소 조각이 있는 채로 새로 연다
      else window.location.assign(`/lunch/${roomId}#k=${adminKey}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "방을 만들지 못했어요.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-bold">
        방 이름 (선택)
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={DEFAULT_ROOM_NAME}
          maxLength={ROOM_NAME_MAX_LENGTH}
          className="field font-normal"
        />
      </label>
      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? "만드는 중…" : "방 만들기"}
      </button>
      <p role="alert" className="text-sm text-danger empty:hidden">
        {error}
      </p>
    </form>
  );
}
