import type { MetadataRoute } from "next";
import { GAMES } from "@/lib/games";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const games = GAMES.filter((game) => game.open).flatMap(({ href }) => [href, `${href}/rules`]);
  return ["", ...games, "/about", "/privacy", "/terms", "/contact"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
