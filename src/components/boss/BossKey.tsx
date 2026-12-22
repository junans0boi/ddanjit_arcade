"use client";

import { useEffect, useRef, useState } from "react";
import { cornerAt, countTap, isBossEscape, isTap, LINK_WAIT_MS, type Press, type TapRun } from "@/lib/boss/boss";
import { DISGUISE_KEY, DISGUISE_TITLE, parseDisguise } from "@/lib/boss/disguise";
import { setBossOpen } from "@/lib/pause";
import { readStored } from "@/lib/storage";
import { BossScreen } from "./BossScreen";

/** 이 위에서의 탭은 게임 조작이므로 모서리 탭으로 세지 않는다. */
const CONTROLS =
  'a[href], button, input, select, textarea, label, summary, canvas, [role="button"], ' +
  '[contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex="-1"])';

/** 카드 이미지, 나가기 확인처럼 먼저 닫을 창이 떠 있는가 */
const modalOpen = () => document.querySelector("dialog[open]") !== null;

/** 전환에 쓴 탭이 뒤따라 만드는 click을 버리는 시간 */
const CLICK_GUARD_MS = 400;

/**
 * 보스 키(B1). Esc 또는 화면 모서리 세 번 탭으로 전환·복귀한다.
 * 다른 창이 떠 있으면 Esc는 그 창만 닫는다. 화면이 뜬 동안 lib/pause가 게임을 멈춘다.
 * 아래 화면은 그대로 두고 모달 dialog로 덮으므로 상태가 유지되고, 다른 레이어보다 위에 온다.
 */
export function BossKey() {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    openRef.current = open;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    setBossOpen(open);
  }, [open]);

  // 탭 제목 위장: 켜 둔 사람에게만, 보스 화면이 떠 있는 동안만.
  useEffect(() => {
    if (!open || !readStored(DISGUISE_KEY, parseDisguise, false)) return;
    let original = document.title;
    document.title = DISGUISE_TITLE;
    // 아래 화면이 그사이 제목을 바꾸면 기억해 두고 다시 가린다.
    const observer = new MutationObserver(() => {
      if (document.title === DISGUISE_TITLE) return;
      original = document.title;
      document.title = DISGUISE_TITLE;
    });
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      document.title = original;
    };
  }, [open]);

  useEffect(() => {
    let compositionEndedAt: number | null = null;
    let down: (Press & { pointerId: number; onControl: boolean; link: HTMLElement | null }) | null = null;
    /** 모서리에서 두드린 링크. 연속 탭인지 알 때까지 이동을 미룬다. */
    let tappedLink: HTMLElement | null = null;
    let waiting: number | undefined;
    let replaying = false;
    let run: TapRun | null = null;
    let swallowClickUntil = 0;

    const toggle = () => {
      openRef.current = !openRef.current;
      setOpen(openRef.current);
    };

    const onCompositionEnd = (event: CompositionEvent) => {
      compositionEndedAt = event.timeStamp;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const boss = isBossEscape(event, compositionEndedAt) && (openRef.current || !modalOpen());
      // 보스 화면 뒤의 게임이 키를 받지 않게 한다. keyup은 "떼면 가리기"가 있으므로 막지 않는다.
      if (openRef.current) event.stopImmediatePropagation();
      // 열려 있을 때의 Esc는 전환하지 않더라도 dialog가 저절로 닫히지 않게 막는다.
      if (boss || (openRef.current && event.key === "Escape")) event.preventDefault();
      if (boss) toggle();
    };

    const onPointerDown = (event: PointerEvent) => {
      window.clearTimeout(waiting);
      tappedLink = null;
      if (!event.isPrimary || event.button !== 0) {
        down = null;
        run = null;
        return;
      }
      swallowClickUntil = 0;
      const control = event.target instanceof Element ? event.target.closest<HTMLElement>(CONTROLS) : null;
      // 게임 화면의 위쪽 모서리에는 늘 링크(홈으로, 하는 법)가 있다. 손가락이면 이것도 모서리 탭으로 센다.
      const link = event.pointerType !== "mouse" && control?.matches("a[href]") ? control : null;
      down = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        time: event.timeStamp,
        onControl: control !== null && link === null,
        link,
      };
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!down || down.pointerId !== event.pointerId) return;
      const press = down;
      down = null;
      const up = { x: event.clientX, y: event.clientY, time: event.timeStamp };
      const { clientWidth, clientHeight } = document.documentElement;
      const corner =
        !press.onControl && isTap(press, up)
          ? cornerAt(up.x, up.y, clientWidth, Math.max(clientHeight, window.innerHeight))
          : null;
      tappedLink = corner ? press.link : null;
      const result = countTap(run, corner, up.time);
      run = result.run;
      if (result.triggered) {
        swallowClickUntil = up.time + CLICK_GUARD_MS;
        tappedLink = null;
        toggle();
      }
    };

    // 브라우저가 밀기(스크롤)로 가져간 입력
    const onPointerCancel = () => {
      down = null;
      run = null;
    };

    const onClick = (event: MouseEvent) => {
      if (replaying) return;
      const link = tappedLink;
      if (event.timeStamp > swallowClickUntil && !link) return;
      swallowClickUntil = 0;
      tappedLink = null;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!link) return;
      waiting = window.setTimeout(() => {
        replaying = true;
        link.click();
        replaying = false;
      }, LINK_WAIT_MS);
    };

    // 모서리를 연달아 두드릴 때 두 번 탭 확대가 끼어들지 않게 한다. 손가락 확대·스크롤은 그대로다.
    const root = document.documentElement;
    const previousTouchAction = root.style.touchAction;
    root.style.touchAction = "manipulation";

    // 게임이 이벤트 전파를 막아도 동작하도록 capture 단계에서 받는다.
    window.addEventListener("compositionend", onCompositionEnd, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointerup", onPointerUp, true);
    window.addEventListener("pointercancel", onPointerCancel, true);
    window.addEventListener("click", onClick, true);
    return () => {
      root.style.touchAction = previousTouchAction;
      window.clearTimeout(waiting);
      window.removeEventListener("compositionend", onCompositionEnd, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("pointercancel", onPointerCancel, true);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="표"
      // Android 뒤로 가기처럼 브라우저가 직접 닫은 경우. close 이벤트는 늦게 오므로,
      // 그사이 다시 열렸으면 무시한다.
      onClose={(event) => {
        if (!event.currentTarget.open) setOpen(false);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none select-none overflow-auto overscroll-contain border-0 bg-[#f1f1f1] p-0 text-[#2b2b2b] outline-none [color-scheme:light]"
    >
      {open && <BossScreen />}
    </dialog>
  );
}
