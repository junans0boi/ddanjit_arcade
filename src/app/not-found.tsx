import type { Metadata } from "next";
import Link from "next/link";
import { ExitDoor } from "@/components/office";

export const metadata: Metadata = { title: "없는 화면" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[80dvh] w-full max-w-sm flex-col items-center justify-center gap-4 px-5 text-center">
      <ExitDoor className="size-28" />
      <h1 className="font-display text-3xl">이 문은 막혀 있어요</h1>
      <p className="text-muted">주소가 바뀌었거나 없는 화면이에요.</p>
      <Link href="/" className="btn-primary">
        홈으로
      </Link>
    </main>
  );
}
