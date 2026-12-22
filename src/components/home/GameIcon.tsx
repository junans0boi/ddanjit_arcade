import { Person } from "@/components/office";
import type { GameSlug } from "@/lib/games";

const INK = "#1e2550";

/** 홈 목록의 그림. 공용 인물과 사무실 물건으로 그린다. */
const ICONS: Record<Exclude<GameSlug, "kaltoe">, { background: string; art: React.ReactNode }> = {
  nunchi: {
    background: "#8a6bff",
    art: (
      <>
        <Person role="me" facing="right" x="-7" y="11" width="38" height="38" />
        <Person role="staff" facing="left" x="17" y="11" width="38" height="38" />
        <path d="M24 4v6M24 13.5v.1" stroke="#ffd23f" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
  },
  liar: {
    background: "#ff7a59",
    art: (
      <>
        <Person role="staff" x="-6" y="7" width="32" height="32" />
        <Person role="staff" color="#e2557f" x="22" y="7" width="32" height="32" />
        <Person role="me" x="5" y="13" width="38" height="38" />
        <path
          d="M15 23.5h18v3.5q0 3-3.5 3-3 0-4.5-2.5h-2Q21.5 30 18.5 30 15 30 15 27z"
          fill={INK}
        />
        <path d="M18 26h3.5M26.5 26H30" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  race: {
    background: "#27a567",
    art: (
      <>
        <path d="M3 17h9M1 25h9M4 33h7" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        <Person role="me" facing="right" hasBag x="7" y="3" width="42" height="42" />
      </>
    ),
  },
  typing: {
    background: "#3b7cff",
    art: (
      <>
        <rect x="5" y="14" width="38" height="22" rx="4" fill="#fff" stroke={INK} strokeWidth="2" />
        <path d="M10 20.5h28M10 25.5h28" stroke={INK} strokeWidth="3" strokeDasharray="3 2.2" />
        <path d="M16 31h16" stroke="#ff7a59" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
  },
  salary: {
    background: "#ffd23f",
    art: (
      <>
        <circle cx="24" cy="24" r="16" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <path d="M14.5 18.5 18 30l3.5-9h5l3.5 9 3.5-11.5M13.5 24h21" stroke={INK} strokeWidth="2.5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </>
    ),
  },
};

export function GameIcon({ slug }: { slug: keyof typeof ICONS }) {
  const { background, art } = ICONS[slug];
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-12 shrink-0 rounded-xl" style={{ background }}>
      {art}
    </svg>
  );
}
