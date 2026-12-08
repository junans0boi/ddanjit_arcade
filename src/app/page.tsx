import { site } from "@/lib/site";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-3xl font-bold">{site.name}</h1>
      <p>{site.description}</p>
      <p className="text-sm opacity-60">준비 중입니다.</p>
    </main>
  );
}
