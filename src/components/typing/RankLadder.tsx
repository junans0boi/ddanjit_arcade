import { type Rank, RANKS } from "@/lib/typing/rank";

/** 직급표. 높은 직급이 위에 온다. */
export function RankLadder({ current }: { current: Rank | null }) {
  return (
    <section aria-labelledby="rank-ladder">
      <h2 id="rank-ladder" className="font-display text-xl">
        직급표
      </h2>
      <ol reversed className="mt-2">
        {[...RANKS].reverse().map((rank) => (
          <li
            key={rank.title}
            aria-current={rank === current || undefined}
            className={`flex min-h-11 items-center gap-3 border-b border-line py-1.5 ${
              rank === current ? "rounded-lg border-transparent bg-lamp px-2.5 text-ink" : ""
            }`}
          >
            <span className="min-w-0 flex-1">{rank.title}</span>
            <span className={`shrink-0 text-right text-sm ${rank === current ? "" : "text-muted"}`}>
              {rank.cpm === 0 ? "여기서 시작" : `${rank.cpm}타부터`}
              {rank.accuracy > 0 && <span className="block">정확도 {rank.accuracy}%</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
