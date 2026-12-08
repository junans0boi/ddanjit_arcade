"use client";

import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

const HOLD_KEYS = [" ", "Enter"];

/**
 * 버튼을 누르고 있는 동안에만 secret을 그린다. 가려진 동안에는 문서에 내용이 없다.
 * 손 떼기, 취소, 버튼 밖으로 벗어남, 초점 잃음, 창·탭 전환에서 바로 가린다.
 */
export function HoldToReveal({ secret, onReveal }: { secret: React.ReactNode; onReveal: () => void }) {
  const [shown, setShown] = useState(false);

  // 앱 전환 화면에 내용이 남지 않도록 그 자리에서 다시 그린다.
  const hide = useCallback(() => flushSync(() => setShown(false)), []);

  function show() {
    setShown(true);
    onReveal();
  }

  useEffect(() => {
    if (!shown) return;
    const onVisibility = () => document.visibilityState === "hidden" && hide();
    // 다른 키(Esc, Tab 등)를 누르면 가린다.
    const onKeyDown = (event: KeyboardEvent) => !HOLD_KEYS.includes(event.key) && hide();
    const events = ["pointerup", "pointercancel", "blur", "pagehide"] as const;
    for (const name of events) window.addEventListener(name, hide);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      for (const name of events) window.removeEventListener(name, hide);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [shown, hide]);

  return (
    <div
      className="flex flex-col gap-4 select-none [-webkit-touch-callout:none]"
      onContextMenu={(event) => event.preventDefault()}
    >
      {/* 높이를 고정해야 내용이 바뀌어도 버튼이 손가락 밑에서 움직이지 않는다. */}
      <div className="card flex h-48 flex-col items-center justify-center gap-2 overflow-hidden text-center" aria-live="assertive">
        {shown ? secret : <p className="text-text-muted">가려져 있어요</p>}
      </div>
      <button
        type="button"
        className="btn-primary h-28 touch-none"
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0) show();
        }}
        // 터치는 누른 요소가 포인터를 붙잡아 leave가 오지 않을 수 있어 좌표로도 확인한다.
        onPointerMove={(event) => {
          if (!shown) return;
          const box = event.currentTarget.getBoundingClientRect();
          const { clientX: x, clientY: y } = event;
          if (x < box.left || x > box.right || y < box.top || y > box.bottom) hide();
        }}
        onPointerUp={hide}
        onPointerCancel={hide}
        onPointerLeave={hide}
        onKeyDown={(event) => {
          if (!HOLD_KEYS.includes(event.key)) return;
          event.preventDefault();
          if (!event.repeat) show();
        }}
        onKeyUp={(event) => {
          if (!HOLD_KEYS.includes(event.key)) return;
          event.preventDefault();
          hide();
        }}
        onBlur={hide}
      >
        누르고 있는 동안 보기
      </button>
      <p className="text-center text-sm text-text-muted">
        손을 떼면 바로 가려져요. 키보드는 스페이스나 엔터를 누르고 계세요.
      </p>
    </div>
  );
}
