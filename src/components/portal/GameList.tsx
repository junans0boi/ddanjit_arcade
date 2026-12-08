import Link from "next/link";
import { GAMES, type Game } from "@/lib/games";
import { catalogSections } from "@/lib/portal/catalog";

function GameItem({ game }: { game: Game }) {
  const body = (
    <>
      <span className="min-w-0">
        <span className="block font-bold">{game.title}</span>
        <span className="block text-sm text-text-muted">{game.summary}</span>
      </span>
      {!game.open && <span className="shrink-0 text-xs text-text-muted">준비 중</span>}
    </>
  );
  const layout = "card flex items-center justify-between gap-3";

  // 열지 않은 항목에는 링크를 걸지 않는다.
  return game.open ? (
    <Link href={game.href} className={`${layout} hover:border-accent`}>
      {body}
    </Link>
  ) : (
    <div className={`${layout} border-dashed`}>{body}</div>
  );
}

export function GameList() {
  return catalogSections(GAMES).map((section) => (
    <section key={section.category} aria-labelledby={`games-${section.category}`}>
      <h2 id={`games-${section.category}`} className="mb-2 text-lg font-extrabold">
        {section.label}
      </h2>
      <ul className="flex flex-col gap-2">
        {section.games.map((game) => (
          <li key={game.slug}>
            <GameItem game={game} />
          </li>
        ))}
      </ul>
    </section>
  ));
}
