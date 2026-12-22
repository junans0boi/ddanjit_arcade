import Link from "next/link";
import { Icon } from "@/components/Icon";
import { gameOf, type GameSlug } from "@/lib/games";
import { GameIcon } from "./GameIcon";

/** 홈 목록의 한 줄. 아직 열지 않은 게임에는 링크를 걸지 않는다. */
export function GameRow({ slug, note }: { slug: Exclude<GameSlug, "kaltoe">; note?: string }) {
  const { href, title, summary, open } = gameOf(slug);
  const body = (
    <>
      <GameIcon slug={slug} />
      <span className="min-w-0 flex-1">
        <b className="block font-display text-xl leading-tight font-normal">{title}</b>
        <span className="block text-muted">{note ?? summary}</span>
      </span>
    </>
  );
  const row = "flex min-h-16 items-center gap-3.5 py-2";

  return open ? (
    <Link href={href} className={`${row} group`}>
      {body}
      <Icon name="arrow" className="size-5 text-muted transition-transform duration-150 group-hover:translate-x-1" />
    </Link>
  ) : (
    <div className={row}>
      {body}
      <span className="shrink-0 text-sm text-muted">준비 중</span>
    </div>
  );
}
