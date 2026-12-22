import type { OfficeSvgProps } from "./Person";

const INK = "#1e2550";

/** 길과 시선을 막는 책상 */
export function Desk(props: OfficeSvgProps) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...props}>
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M5 36h46v14q0 2-2 2H7q-2 0-2-2z" fill="#8a5a44" />
        <rect x="2.5" y="20" width="51" height="19" rx="3.5" fill="#c78d69" />
        <path d="M33 43h13v5H33z" fill="#a06b50" strokeWidth="1.3" />
        {/* 모니터 */}
        <path d="M23 21h10l1.5 5h-13z" fill="#6d7699" strokeWidth="1.3" />
        <rect x="13.5" y="3.5" width="29" height="19" rx="2.5" fill={INK} />
      </g>
      <rect x="16" y="6" width="24" height="14" rx="1" fill="#cfeaff" />
      <path d="M19 10h11M19 13.5h15M19 17h8" stroke="#5b8fd0" strokeWidth="1.6" strokeLinecap="round" />
      {/* 자판, 컵, 서류 */}
      <rect x="17" y="29" width="20" height="6" rx="1.5" fill="#f4f6ff" stroke={INK} strokeWidth="1.2" />
      <path d="M20 32h14" stroke="#8a91b8" strokeWidth="1.6" strokeDasharray="1.8 1.2" />
      <path d="M42.5 27h6v7h-6zM48.5 29q2.5 0 0 3.5" fill="#ff7a59" stroke={INK} strokeWidth="1.2" />
      <path d="M6 28l7-1.5 1.5 7-7 1.5z" fill="#fff" stroke={INK} strokeWidth="1.2" />
    </svg>
  );
}

/** 뒤에 숨을 수 있는 화분 */
export function Plant(props: OfficeSvgProps) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...props}>
      <ellipse cx="28" cy="51.5" rx="14" ry="3.5" fill="#000" opacity=".16" />
      <g stroke="#145c39" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M27 38Q5 38 5 20q16-1 22 18z" fill="#2fa36b" />
        <path d="M29 38q22 0 22-18-16-1-22 18z" fill="#2fa36b" />
        <path d="M28 38Q9 24 15 7q15 6 13 31z" fill="#43bd80" />
        <path d="M28 38q19-14 13-31-15 6-13 31z" fill="#43bd80" />
        <path d="M28 38Q17 18 28 2q11 16 0 36z" fill="#5fd499" />
        <path d="M28 10v26" fill="none" strokeWidth="1.3" />
      </g>
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M18 40h20l-3 11.5H21z" fill="#e8694a" />
        <rect x="15.5" y="35.5" width="25" height="6" rx="2" fill="#ff8563" />
      </g>
    </svg>
  );
}

/** 챙겨야 하는 가방. 인물의 hasBag과 같은 색이다. */
export function Bag(props: OfficeSvgProps) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...props}>
      <ellipse cx="28" cy="49" rx="19" ry="3.5" fill="#000" opacity=".16" />
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M20 17v-5q0-3 3-3h10q3 0 3 3v5" fill="none" strokeWidth="3.6" />
        <rect x="8" y="16" width="40" height="31" rx="5" fill="#8a4bd6" />
        <path d="M8 21q0-5 5-5h30q5 0 5 5v6q-20 8-40 0z" fill="#a56bee" />
        <rect x="23.5" y="26" width="9" height="9" rx="2" fill="#ffd23f" />
      </g>
      <path d="M28 29v3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** 나가는 문. open이면 문이 열려 노을이 보인다. */
export function ExitDoor({ open = false, ...props }: OfficeSvgProps & { open?: boolean }) {
  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...props}>
      <rect x="7" y="16" width="42" height="40" fill={INK} />
      <rect x="10.5" y="19" width="35" height="37" fill={open ? "#ff9a76" : "#156b41"} />
      {open ? (
        <>
          <circle cx="32" cy="43" r="7" fill="#ffe0a0" />
          <path d="M10.5 19 22 23v33H10.5z" fill="#27a567" stroke={INK} strokeWidth="1.5" />
        </>
      ) : (
        <>
          <rect x="12.5" y="21" width="31" height="35" rx="1" fill="#27a567" />
          <path d="M28 21v35" stroke="#156b41" strokeWidth="1.8" />
          <path d="M24.5 36v6M31.5 36v6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      <rect x="4" y="1" width="48" height="19" rx="3.5" fill="#fff" stroke={INK} strokeWidth="1.8" />
      <text
        x="28"
        y="15.8"
        textAnchor="middle"
        fill="#156b41"
        fontSize="15.5"
        fontFamily="var(--font-jua), system-ui, sans-serif"
      >
        퇴근
      </text>
    </svg>
  );
}
