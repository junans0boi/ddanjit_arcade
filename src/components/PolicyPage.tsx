import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SITE_NAME } from "@/lib/site";

/** 소개·정책·하는 법 페이지의 공통 틀. 본문은 h2, p, ul로 쓴다. 하는 법은 back에 게임 주소를 준다. */
export function PolicyPage({
  title,
  back = "/",
  children,
}: {
  title: string;
  back?: `/${string}`;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto min-h-[70dvh] max-w-xl px-5 py-8">
      <Link href={back} className="-ml-2 inline-flex min-h-11 items-center gap-1 pr-3 text-muted">
        <Icon name="back" />
        {back === "/" ? SITE_NAME : "게임으로"}
      </Link>
      <h1 className="mt-4 font-display text-3xl">{title}</h1>
      <div className="mt-6 leading-7 text-muted [&_a]:text-fg [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-xl [&_h2]:text-fg [&_li]:mb-1 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </main>
  );
}
