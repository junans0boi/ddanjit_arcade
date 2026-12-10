import type { Metadata, Viewport } from "next";
import { Gasoek_One } from "next/font/google";
import { BossKey } from "@/components/boss/BossKey";
import { PageViewTracker } from "@/components/PageViewTracker";
import { Celebration } from "@/components/quest/Celebration";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

/** 제목·숫자용 글꼴 하나만 빌드 때 받아 우리 서버에서 낸다. 방문자 브라우저는 구글에 요청하지 않는다. 본문은 기기 글꼴. */
const display = Gasoek_One({ weight: "400", subsets: ["latin"], variable: "--font-gasoek", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: { siteName: SITE_NAME, locale: "ko_KR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#f3f1ff", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`h-full antialiased ${display.variable}`}>
      <body className="flex min-h-full flex-col">
        {children}
        <SiteFooter />
        <PageViewTracker />
        <Celebration />
        <BossKey />
      </body>
    </html>
  );
}
