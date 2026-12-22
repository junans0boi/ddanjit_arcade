"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Person } from "@/components/office";
import type { Card, Look } from "@/lib/liar/game";
import { subscribePause } from "@/lib/pause";

const HOLD_KEYS = [" ", "Enter"];

/**
 * 버튼을 누르고 있는 동안에만 카드 내용을 그린다. 가려진 동안에는 문서에 내용이 없다.
 * 손 떼기, 취소, 버튼 밖으로 벗어남, 초점 잃음, 뒤로 가기, 보스 화면, 창·탭 전환에서 바로 가린다.
 */
export function HoldToReveal({
  card,
  hint,
  covered = "가려져 있어요",
  seen = false,
  onHide,
}: {
  card: Card;
  /** 제시어 아래 한 줄. 라이어 카드와 줄 수를 맞춰 멀리서 구분되지 않게 한다. */
  hint: string;
  /** 가려진 카드에 적는 말 */
  covered?: string;
  /** 이미 봤으면 눈에 덜 띄게 한다. 다음에 누를 것은 넘기기 버튼이다. */
  seen?: boolean;
  onHide?: (look: Look) => void;
}) {
  const [shown, setShown] = useState(false);
  const shownAt = useRef<number | null>(null);
  const button = useRef<HTMLButtonElement>(null);

  const show = () => {
    shownAt.current = performance.now();
    setShown(true);
  };

  const hide = useCallback(
    (released: boolean) => {
      if (shownAt.current === null) return;
      const heldMs = performance.now() - shownAt.current;
      shownAt.current = null;
      // 앱 전환 화면에 내용이 남지 않도록 그 자리에서 다시 그린다.
      flushSync(() => setShown(false));
      onHide?.({ heldMs, released });
    },
    [onHide],
  );

  useEffect(() => {
    if (!shown) return;
    const release = () => hide(true);
    const cancel = () => hide(false);
    // 터치는 누른 요소가 포인터를 붙잡아 leave가 오지 않으므로 좌표로 벗어남을 안다.
    const onMove = ({ clientX: x, clientY: y, isPrimary }: PointerEvent) => {
      const box = button.current?.getBoundingClientRect();
      if (isPrimary && box && (x < box.left || x > box.right || y < box.top || y > box.bottom)) cancel();
    };
    // 다른 손가락으로 무언가를 누르면 가린다.
    const onDown = (event: PointerEvent) => !event.isPrimary && cancel();
    const onKeyUp = (event: KeyboardEvent) => HOLD_KEYS.includes(event.key) && release();
    // 다른 키(Esc, Tab 등)를 누르면 가린다.
    const onKeyDown = (event: KeyboardEvent) => !HOLD_KEYS.includes(event.key) && cancel();

    const cancels = ["pointercancel", "blur", "pagehide", "popstate"] as const;
    for (const name of cancels) window.addEventListener(name, cancel);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("keydown", onKeyDown);
    const unsubscribe = subscribePause((paused) => paused && cancel());
    return () => {
      for (const name of cancels) window.removeEventListener(name, cancel);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("keydown", onKeyDown);
      unsubscribe();
    };
  }, [shown, hide]);

  // 길게 누를 때의 글 선택·돋보기와, 손을 뗀 뒤 다음 화면을 누르는 가짜 클릭을 막는다.
  // React의 touchstart는 막을 수 없는(passive) 처리라 직접 붙인다.
  useEffect(() => {
    const element = button.current;
    const prevent = (event: TouchEvent) => event.preventDefault();
    element?.addEventListener("touchstart", prevent, { passive: false });
    return () => element?.removeEventListener("touchstart", prevent);
  }, []);

  return (
    <div
      className="flex flex-col gap-4 select-none [-webkit-touch-callout:none]"
      onContextMenu={(event) => event.preventDefault()}
    >
      {/*
        높이를 고정해야 버튼이 손가락 밑에서 움직이지 않는다. 비밀이라 aria-live로 읽어 주지 않는다.
        번역기가 글자를 바꿔 넣으면 가려도 남을 수 있어 번역에서 뺀다.
      */}
      <div
        translate="no"
        className={`flex h-44 flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl px-3 text-center ${
          shown ? "bg-floor text-ink" : "bg-surface text-muted"
        }`}
      >
        {shown ? (
          // 라이어 카드도 색과 짜임이 같다. 옆에서 얼핏 봐도 티가 나지 않아야 한다.
          <>
            <p>{card.kind === "liar" ? "당신은" : "제시어"}</p>
            <p className="font-display text-4xl leading-tight">{card.kind === "liar" ? "라이어" : card.word}</p>
            <p>{card.kind === "liar" ? "제시어를 아는 척하세요" : hint}</p>
          </>
        ) : (
          <>
            <Person role="staff" facing="up" className="size-20" />
            <p>{covered}</p>
          </>
        )}
      </div>
      <button
        ref={button}
        type="button"
        className={`h-28 touch-none ${seen ? "btn-secondary" : "btn-primary"}`}
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0) show();
        }}
        onPointerLeave={() => hide(false)}
        onKeyDown={(event) => {
          if (!HOLD_KEYS.includes(event.key)) return;
          event.preventDefault();
          if (!event.repeat) show();
        }}
        // 스페이스를 뗄 때 생기는 클릭을 막는다. 가리기는 window에서 한다.
        onKeyUp={(event) => HOLD_KEYS.includes(event.key) && event.preventDefault()}
        onBlur={() => hide(false)}
      >
        {seen ? "꾹 눌러 다시 보기" : "꾹 누르고 있는 동안 보기"}
      </button>
    </div>
  );
}
