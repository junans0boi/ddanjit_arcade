"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { OPERATOR } from "@/lib/site";

const LINKS = [
  ["/about", "소개"],
  ["/privacy", "개인정보처리방침"],
  ["/terms", "이용약관"],
  ["/contact", "문의"],
] as const;

/** 모든 화면의 공통 푸터. 게임 화면은 높이가 화면 전체라 스크롤해야 보인다. */
export function SiteFooter() {
  const wide = usePathname() === "/";

  return (
    <footer
      className={`mx-auto mt-10 w-full max-w-xl border-t border-line px-5 py-8 text-sm text-muted ${wide ? "lg:max-w-6xl lg:px-10" : ""}`}
    >
      <nav aria-label="사이트 정보">
        <ul className="flex flex-wrap gap-x-4">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="inline-flex min-h-11 min-w-11 items-center">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-3">
        운영 {OPERATOR.brand} {OPERATOR.name}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-3">
        <a href={`https://${OPERATOR.homepage}`} className="inline-flex min-h-11 items-center">{OPERATOR.homepage}</a>
        <a href={`mailto:${OPERATOR.email}`} className="inline-flex min-h-11 items-center">{OPERATOR.email}</a>
      </p>
      <p className="mt-1">© {OPERATOR.brand}</p>
    </footer>
  );
}
