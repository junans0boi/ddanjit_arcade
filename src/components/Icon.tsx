/** 선 아이콘. 외부 이미지 없이 그린다(D10). 꾸밈용이라 읽기 도구에는 숨긴다. */
const PATHS = {
  back: <path d="M15 5l-7 7 7 7" />,
  arrow: <path d="M9 5l7 7-7 7" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none stroke-current ${className}`}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
