import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SITE_NAME } from "@/lib/site";

/** 게임·도구 화면의 공통 틀. rulesHref가 있으면 설명 페이지 링크를 단다. */
export function GameShell({
  title,
  rulesHref,
  children,
}: {
  title: string;
  rulesHref?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-[18px] py-4">
      <div className="flex items-center justify-between gap-3 text-sm font-extrabold text-text-muted">
        <Link href="/" className="-ml-1 inline-flex min-h-11 items-center gap-1 hover:text-accent">
          <Icon name="back" className="size-[18px]" />
          {SITE_NAME}
        </Link>
        {rulesHref && (
          <Link
            href={rulesHref}
            className="inline-flex min-h-9 items-center rounded-[10px] bg-surface px-3 text-[13px] hover:text-accent"
          >
            하는 법
          </Link>
        )}
      </div>
      <h1 className="font-display text-[28px] leading-tight">{title}</h1>
      {children}
    </main>
  );
}
