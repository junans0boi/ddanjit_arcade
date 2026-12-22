"use client";

import { useEffect, useRef } from "react";

/**
 * 화면 위에 겹치는 창. Esc와 뒤로 가기(안드로이드)는 이 창만 닫고 보스 화면을 열지 않는다.
 * 초점 가두기와 돌려놓기는 <dialog>가 한다. 처음 초점을 받을 단추에는 data-autofocus를 단다. 겹치는 창은 모두 이것으로 만든다.
 */
export function Modal({
  open,
  onClose,
  label,
  className = "m-auto w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl p-5",
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** 화면 낭독기가 읽는 창 이름 */
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) {
      dialog.showModal();
      // React의 autoFocus는 창이 열리기 전에 불려서 듣지 않는다.
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      // close 이벤트는 늦게 온다. 그사이 다시 열렸으면 무시한다.
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      className={`max-h-none max-w-none bg-bg text-fg backdrop:bg-ink/70 ${className}`}
    >
      {open && children}
    </dialog>
  );
}
