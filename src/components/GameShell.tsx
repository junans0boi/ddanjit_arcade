import Link from "next/link";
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
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-5 py-6">
      <div className="flex items-center justify-between gap-3 text-sm text-text-muted">
        <Link href="/" className="inline-flex min-h-11 items-center">
          ← {SITE_NAME}
        </Link>
        {rulesHref && (
          <Link href={rulesHref} className="inline-flex min-h-11 items-center underline">
            하는 법
          </Link>
        )}
      </div>
      <h1 className="text-2xl font-extrabold">{title}</h1>
      {children}
    </main>
  );
}
