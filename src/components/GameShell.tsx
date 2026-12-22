"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import { useExitGuard } from "@/components/useExitGuard";

export interface GameShellProps {
  title: string;
  rulesHref: string;
  /** 게임은 night, 읽고 입력하는 화면은 day */
  tone: "night" | "day";
  /** 안내·기록 등. PC에서는 판 오른쪽, 모바일에서는 판 아래에 온다. */
  aside?: React.ReactNode;
  /** 판이 진행 중이라 나가면 잃는 것이 있을 때 true. 뒤로 가기, 링크, 새로고침 전에 묻는다. */
  guardExit?: boolean;
  children: React.ReactNode;
}

/** 게임·도구 화면의 공통 틀. 상단 한 줄(3.5rem) 아래를 children이 채운다. */
export function GameShell({ title, rulesHref, tone, aside, guardExit = false, children }: GameShellProps) {
  const { leaving, onLinkClick, stay, leave } = useExitGuard(guardExit);
  const width = aside ? "max-w-xl lg:max-w-5xl" : "max-w-xl";

  return (
    <main data-tone={tone} className="flex min-h-dvh flex-col bg-bg text-fg">
      <header className={`mx-auto flex h-14 w-full items-center gap-1 px-2 ${width}`}>
        <Link
          href="/"
          aria-label="홈으로"
          className="grid size-11 shrink-0 place-items-center rounded-xl"
          onClick={(event) => onLinkClick(event, "/")}
        >
          <Icon name="back" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate font-display text-2xl">{title}</h1>
        <Link
          href={rulesHref}
          className="grid min-h-11 shrink-0 place-items-center rounded-xl px-3 text-muted"
          onClick={(event) => onLinkClick(event, rulesHref)}
        >
          하는 법
        </Link>
      </header>

      <div
        className={`mx-auto flex w-full flex-1 flex-col gap-6 px-4 pb-6 ${width} ${
          aside ? "lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10" : ""
        }`}
      >
        <div className={`flex min-w-0 flex-col gap-4 ${aside ? "" : "flex-1"}`}>{children}</div>
        {aside && <aside className="flex min-w-0 flex-col gap-4">{aside}</aside>}
      </div>

      <Modal open={leaving !== null} onClose={stay} label="나가기 확인">
        <p className="font-display text-xl">지금 나갈까요?</p>
        <p className="mt-1 text-muted">하던 판은 저장되지 않아요.</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button type="button" className="btn-secondary min-h-14" onClick={leave}>
            나가기
          </button>
          <button type="button" className="btn-primary" onClick={stay} data-autofocus>
            계속하기
          </button>
        </div>
      </Modal>
    </main>
  );
}
