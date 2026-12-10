import Link from "next/link";
import { Icon } from "@/components/Icon";
import { GAMES, type Game } from "@/lib/games";
import { catalogSections } from "@/lib/portal/catalog";
import { GameRecord } from "./GameRecord";
import { CATEGORY_TAGLINES, LOOK } from "./look";

function Badge({ game, className }: { game: Game; className: string }) {
  const look = LOOK[game.slug] ?? { icon: "quiz", badge: "bg-accent text-white" };
  return (
    <span className={`grid shrink-0 place-items-center rounded-[14px] ${look.badge} ${className}`}>
      <Icon name={look.icon} />
    </span>
  );
}

/** 모임용·쉬는 시간용: 모바일은 한 줄 목록, PC는 세 칸 격자 */
function GameItem({ game }: { game: Game }) {
  const layout =
    "flex items-center gap-3 rounded-2xl bg-surface p-3.5 lg:h-full lg:flex-col lg:items-start lg:p-[18px]";
  const body = (
    <>
      <Badge game={game} className={`size-12 lg:size-11 ${game.open ? "" : "opacity-50 grayscale"}`} />
      <span className="min-w-0">
        <b className="block text-[17px]">{game.title}</b>
        <span className="block text-[13px] text-text-muted">{game.summary}</span>
      </span>
      {game.open ? (
        <GameRecord slug={game.slug} />
      ) : (
        <span className="ml-auto shrink-0 rounded-full bg-bg px-2.5 py-1 text-xs font-bold text-text-muted lg:ml-0">
          준비 중
        </span>
      )}
    </>
  );

  // 열지 않은 항목에는 링크를 걸지 않는다.
  return game.open ? (
    <Link
      href={game.href}
      className={`${layout} transition hover:translate-x-1 hover:shadow-[0_0_0_2px_var(--accent)] active:scale-[0.98] lg:hover:translate-x-0`}
    >
      {body}
    </Link>
  ) : (
    <div className={`${layout} border-2 border-dashed border-border bg-transparent`}>{body}</div>
  );
}

/** 도구: 모바일은 세 칸 타일, PC는 게임과 같은 카드 */
function ToolItem({ game }: { game: Game }) {
  return (
    <Link
      href={game.href}
      className="flex h-full min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl bg-surface p-3 text-center text-sm font-extrabold transition hover:shadow-[0_0_0_2px_var(--accent)] active:scale-[0.97] lg:items-start lg:justify-start lg:gap-3 lg:p-[18px] lg:text-left"
    >
      <Badge game={game} className="size-10 lg:size-11" />
      <span>
        <span className="block lg:text-[17px]">{game.title}</span>
        <span className="hidden text-[13px] font-normal text-text-muted lg:block">{game.summary}</span>
      </span>
    </Link>
  );
}

export function GameList() {
  return catalogSections(GAMES).map((section) => (
    <section key={section.category} aria-labelledby={`games-${section.category}`} className="scroll-mt-6">
      <div className="mb-2.5 flex items-baseline gap-2">
        <h2 id={`games-${section.category}`} className="text-[17px] font-extrabold">
          {section.label}
        </h2>
        <span className="text-[13px] font-bold text-text-muted">{CATEGORY_TAGLINES[section.category]}</span>
      </div>
      <ul
        className={
          section.category === "tool"
            ? "grid grid-cols-3 gap-2.5 lg:gap-3.5"
            : "flex flex-col gap-2.5 lg:grid lg:grid-cols-3 lg:gap-3.5"
        }
      >
        {section.games.map((game) => (
          <li key={game.slug}>
            {section.category === "tool" && game.open ? <ToolItem game={game} /> : <GameItem game={game} />}
          </li>
        ))}
      </ul>
    </section>
  ));
}
