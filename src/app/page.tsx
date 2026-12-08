import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-3xl font-bold">{SITE_NAME}</h1>
      <p>{SITE_DESCRIPTION}</p>
      <p className="text-sm text-text-muted">준비 중입니다.</p>
    </main>
  );
}
