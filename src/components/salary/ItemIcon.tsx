import { useId } from "react";
import type { ItemId } from "@/lib/salary/items";

const INK = "#1e2550";

const SHAPES: Record<ItemId, React.ReactNode> = {
  coffee: (
    <>
      <path d="M11 13h26l-3 29q-.3 2-2.5 2h-15q-2.2 0-2.5-2z" fill="#fff" />
      <path d="M12.3 21h23.4l-1.3 13H13.7z" fill="#b57b5a" />
      <path d="M9 13q0-4 3-4h1l1.5-4h19L35 9h1q3 0 3 4z" fill="#ff7a59" />
    </>
  ),
  gimbap: (
    <>
      <circle cx="24" cy="25" r="19" fill="#24453a" />
      <circle cx="24" cy="25" r="15.5" fill="#fff" />
      <rect x="16" y="17" width="8" height="7" rx="1.5" fill="#ffd23f" />
      <rect x="25" y="18" width="7" height="7" rx="1.5" fill="#ff7a59" />
      <rect x="17" y="26" width="7" height="7" rx="1.5" fill="#2fa36b" />
      <rect x="25.5" y="26.5" width="6.5" height="6.5" rx="1.5" fill="#e8a0a0" />
    </>
  ),
  fishbread: (
    <>
      <path d="M34 25q7-8 11-8-2 8 0 17-5 0-11-7z" fill="#c9803f" />
      <path d="M3 26Q9 12 22 13q11 1 15 12-4 12-15 13Q9 38 3 26z" fill="#e0a05a" />
      <path d="M18 18q4 7 0 15M24 19q3 6 0 13M30 21q2 4 0 9" fill="none" strokeWidth="1.5" />
      <circle cx="11" cy="23.5" r="1.8" fill={INK} stroke="none" />
    </>
  ),
  chicken: (
    <>
      <path d="M27 28l9 9q4-1 5 2t-2 4q-1 4-4.5 3T33 41l-9-9z" fill="#fff" />
      <path d="M7 18Q8 6 20 6t14 11q2 10-6 15-9 4-16-2-6-5-5-12z" fill="#d9853b" />
      <path d="M14 15q3-4 7-4M15 23h.1M24 21h.1M21 27h.1" fill="none" strokeLinecap="round" />
    </>
  ),
};

/** 지금 벌고 있는 한 개가 아래부터 차오른다. */
export function ItemIcon({ item, fill, className }: { item: ItemId; fill: number; className?: string }) {
  const id = useId();
  const top = 48 - 48 * fill;
  const shape = (
    <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
      {SHAPES[item]}
    </g>
  );
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <clipPath id={id}>
        <rect y={top} width="48" height={48 - top} />
      </clipPath>
      <g opacity=".2">{shape}</g>
      <g clipPath={`url(#${id})`}>{shape}</g>
    </svg>
  );
}
