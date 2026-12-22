import { monthGrid } from "@/lib/attendance/attendance";
import { WEEKDAYS } from "@/lib/time";
import { type OfficeSvgProps, Person } from "./Person";

/** 창문 하나가 하루. lit 불 켜짐(지난 날), off 불 꺼짐(도장 받은 날), today·todayOff 오늘, later 아직 안 온 날 */
type WindowState = "lit" | "off" | "today" | "todayOff" | "later";

const WIDTH = 300;
const HEIGHT = 334;
const FLOOR = 38;
const COLUMN = 36;
const LOBBY_TOP = 288;
const LEFT = 24;

const INK = "#1e2550";
const DARK = "#141a42";
const BAND = "#2d3770";

/** 불 켜진 창 안의 모습. 26×28 안에 그린다. */
const ROOMS: React.ReactNode[] = [
  // 모니터 앞에 앉은 사람
  <g key="desk">
    <circle cx="8" cy="13" r="3.6" fill="#5a3825" />
    <path d="M3 25q0-8 5-8t5 8z" fill="#3b7cff" />
    <path d="M14 13h9v7h-9zM18 20v4" fill={INK} stroke={INK} />
    <path d="M1 24h24v4H1z" fill="#b57b5a" />
  </g>,
  // 스탠드와 책장
  <g key="lamp">
    <path d="M6 28V11" stroke={INK} strokeWidth="1.4" />
    <path d="M2.5 11 4.5 5h3l2 6z" fill="#ff7a59" />
    <path d="M13 8h11v20H13z" fill="#b57b5a" />
    <path d="M14.5 10h8v4h-8zM14.5 16h8v4h-8zM14.5 22h8v4h-8z" fill="#7d4d38" />
    <path d="M15.5 10v4M17.5 10v4M21 16v4M19 16v4M16 22v4M20 22v4" stroke="#ffe9a8" strokeWidth="1.3" />
  </g>,
  // 창가의 화분
  <g key="plant">
    <path d="M13 21Q2 19 4 9q8 1 9 12 1-11 9-12 2 10-9 12z" fill="#2fa36b" />
    <path d="M13 21Q8 11 13 4q5 7 0 17z" fill="#43bd80" />
    <path d="M8.5 20h9L16 28h-6z" fill="#e8694a" />
  </g>,
  // 블라인드를 반쯤 내리고 기지개
  <g key="stretch">
    <path d="M7 17 5 9M19 17l2-8" stroke="#2f9c8a" strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="13" cy="14" r="3.8" fill="#3a2a22" />
    <path d="M6.5 28q-1-10 6.5-10t6.5 10z" fill="#2f9c8a" />
    <path d="M0 0h26v8H0z" fill="#fff7dc" />
    <path d="M0 2.5h26M0 5h26M0 7.5h26" stroke="#e0bd6c" />
  </g>,
  // 이야기하는 두 사람
  <g key="talk">
    <path d="M7 3h12v6h-6l-3 2.5V9H7z" fill="#fff" />
    <circle cx="7.5" cy="16" r="3.3" fill="#3a2a22" />
    <circle cx="18.5" cy="16" r="3.3" fill="#a9adb8" />
    <path d="M3 28q0-8 4.5-8t4.5 8z" fill="#8a4bd6" />
    <path d="M14 28q0-8 4.5-8t4.5 8z" fill="#4a4f63" />
  </g>,
  // 화이트보드
  <g key="board">
    <path d="M3 5h20v13H3z" fill="#fff" stroke={INK} strokeWidth="1.2" />
    <path d="M6 14l4-4 3 2 6-5" stroke="#ff4d5e" strokeWidth="1.5" fill="none" />
    <path d="M2 24h22v4H2z" fill="#b57b5a" />
    <path d="M5 21h7v3H5z" fill="#cfeaff" />
  </g>,
  // 서류 더미 사이로 보이는 머리
  <g key="papers">
    <circle cx="13" cy="17" r="4.2" fill="#5a3825" />
    <path d="M1 12h7v14H1zM18 15h7v11h-7z" fill="#fff" />
    <path d="M1 15h7M1 18h7M1 21h7M18 18h7M18 21h7" stroke="#b9bfd9" strokeWidth="1.2" />
    <path d="M0 24h26v4H0z" fill="#b57b5a" />
  </g>,
  // 창가에서 커피
  <g key="coffee">
    <circle cx="11" cy="11" r="4" fill="#3a2a22" />
    <path d="M4 28V21q0-6 7-6t7 6v7z" fill="#e8694a" />
    <path d="M17 20h4.5v4H17z" fill="#fff" />
    <path d="M18 17q1-1.5 0-3M20.5 17q1-1.5 0-3" stroke="#c78d3a" fill="none" />
  </g>,
];

const LIT = ["#ffe9a8", "#ffdf8e", "#fff0c4"];

function Pane({ x, y, state, day }: { x: number; y: number; state: WindowState; day: number }) {
  const today = state === "today" || state === "todayOff";
  const dark = state === "off" || state === "todayOff";
  return (
    <g transform={`translate(${x} ${y})`}>
      {today && <rect x="-4" y="-4" width="34" height="36" rx="4" fill="var(--lamp)" />}
      <rect x="-1.5" y="-1.5" width="29" height="31" rx="1.5" fill={DARK} />
      {dark && (
        <>
          <rect width="26" height="28" fill="#2b3878" />
          {/* 정리하고 나간 자리 */}
          <path d="M1 24h24v4H1zM13 14h9v7h-9zM17 21v3M4 17h6v7H4z" fill="#1c2657" stroke="#1c2657" />
          <path d="M2 14 14 0h6L2 21z" fill="#4353a3" opacity=".5" />
        </>
      )}
      {state === "later" && (
        <>
          <rect width="26" height="28" fill="url(#building-glass)" />
          <path d="M4 28 18 0h5L9 28z" fill="#fff" opacity=".13" />
          <path d="M0 9.5h26" stroke={DARK} opacity=".5" />
        </>
      )}
      {(state === "lit" || state === "today") && (
        <rect width="26" height="28" fill={state === "today" ? "#fff6d6" : LIT[day % LIT.length]} />
      )}
      {state === "lit" && ROOMS[(day * 5 + Math.floor(day / 8) * 3) % ROOMS.length]}
      {state === "today" && <Person role="me" hasBag x="-2" y="0.5" width="30" height="30" />}
      <path d="M-2.5 29.5h31" stroke="#46528f" strokeWidth="2" />
    </g>
  );
}

/** 옥상: 물탱크, 안테나, 실외기, 빨랫줄 */
function Rooftop({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <path d="M31 0v-9M53 0v-9M31-2l22-6M53-2 31-8" stroke={DARK} strokeWidth="2" />
      <path d="M27-9h30v-17q-15-6-30 0z" fill="#46528f" />
      <path d="M27-9h30v-4H27zM27-19h30v2H27z" fill="#36417c" />
      <path d="M268 0v-34M260-30h16M263-25h10" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      <circle cx="268" cy="-35" r="2.5" fill="var(--danger)" />
      <path d="M231 0v-13h22V0z" fill="#5a669f" />
      <circle cx="242" cy="-6.5" r="4.5" fill="#36417c" />
      <path d="M242-11v9M237.5-6.5h9" stroke="#5a669f" strokeWidth="1.2" />
    </g>
  );
}

function Lobby() {
  return (
    <g transform={`translate(0 ${LOBBY_TOP})`}>
      <path d="M0 0h300v46H0z" fill="#323d7c" />
      <path d="M0 0h300v4H0z" fill="#46528f" />
      {/* 1층 가게 두 곳: 편의점과 카페 */}
      <path d="M16 14h84v26H16zM200 14h84v26h-84z" fill="#ffe3a0" />
      <path d="M20 26h30v2H20zM20 34h30v2H20z" fill="#b57b5a" />
      <path d="M22 20h4v6h-4zM28 21h4v5h-4zM34 19h4v7h-4zM41 21h5v5h-5zM23 29h5v5h-5zM31 30h6v4h-6zM41 29h4v5h-4z" fill="#2f9c8a" />
      <path d="M28 21h4v5h-4zM41 29h4v5h-4z" fill="#ff7a59" />
      <path d="M60 16h15v24H60z" fill="#3b7cff" />
      <path d="M62 18h11v12H62z" fill="#cfeaff" />
      <path d="M80 14v26" stroke="#323d7c" strokeWidth="2" />
      <circle cx="222" cy="25" r="4" fill="#3a2a22" />
      <path d="M215 40q0-11 7-11t7 11z" fill="#8a4bd6" />
      <path d="M232 33h18v2h-18zM240 35h2v5h-2zM238 29h4v4h-4z" fill="#7d4d38" />
      <circle cx="259" cy="25" r="4" fill="#5a3825" />
      <path d="M252 40q0-11 7-11t7 11z" fill="#2f9c8a" />
      <path d="M273 14v5M269 22l1.5-3h5l1.5 3z" stroke="#7d4d38" fill="#ff7a59" />
      {/* 차양 */}
      {[16, 200].map((x, shop) => (
        <g key={x}>
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M${x + i * 12} 9h12v5q0 4-6 4t-6-4z`}
              fill={i % 2 ? "#fff" : shop ? "#e8694a" : "#27a567"}
            />
          ))}
        </g>
      ))}
      {/* 현관 */}
      <path d="M116 8h68v38h-68z" fill={DARK} />
      <path d="M121 14h27v32h-27zM152 14h27v32h-27z" fill="#ffd98a" />
      <path d="M121 38h27v8h-27zM152 38h27v8h-27z" fill="#f6bf63" />
      <path d="M144.5 27v8M155.5 27v8" stroke={DARK} strokeWidth="2" strokeLinecap="round" />
      <path d="M124 14h7l-7 13zM155 14h7l-7 13z" fill="#fff" opacity=".45" />
      <path d="M108 5h84l4 6h-92z" fill="#46528f" />
      <path d="M0 40h112v6H0zM188 40h112v6H188z" fill="#27306a" />
      {/* 현관 화분 */}
      {[106, 194].map((x) => (
        <g key={x} transform={`translate(${x} 46)`}>
          <circle cy="-17" r="7.5" fill="#2fa36b" />
          <circle cx="-2" cy="-19" r="3.5" fill="#43bd80" />
          <path d="M-5-10H5L4 0h-8z" fill="#e8694a" />
        </g>
      ))}
    </g>
  );
}

export interface BuildingProps extends OfficeSvgProps {
  /** null이면(서버 렌더) 창을 모두 아직 안 온 날로 그린다. */
  today: string | null;
  /** 도장을 받은 날짜 */
  dates: readonly string[];
  monthCount: number;
}

/** 이번 달 출근부를 겸하는 회사 건물. 창문은 월요일부터 7열이고, 주가 많은 달은 층이 높다. 비율은 300:334 */
export function Building({ today, dates, monthCount, ...props }: BuildingProps) {
  const stamped = new Set(dates);
  const weeks: (string | null)[][] = today ? monthGrid(today) : Array.from({ length: 5 }, () => Array(7).fill(null));
  const top = LOBBY_TOP - weeks.length * FLOOR;
  const roof = top - 22;

  const stateOf = (date: string | null): WindowState => {
    if (!today || !date || date > today) return "later";
    if (date === today) return stamped.has(date) ? "todayOff" : "today";
    return stamped.has(date) ? "off" : "lit";
  };

  const label = today
    ? `해 질 녘 회사 건물. 창문 하나가 하루예요. 이번 달 칼퇴 ${monthCount}번, 오늘 창은 ${
        stamped.has(today) ? "꺼졌어요" : "켜져 있어요"
      }.`
    : "해 질 녘 회사 건물";

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label} {...props}>
      <defs>
        <linearGradient id="building-glass" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4a57ab" />
          <stop offset="1" stopColor="#8068bd" />
        </linearGradient>
      </defs>
      <Rooftop y={roof} />

      {/* 본관. 오른쪽 면은 그늘이다. */}
      <path d={`M8 ${roof}h284V${LOBBY_TOP}H8z`} fill={INK} />
      <path d={`M282 ${roof}h10V${LOBBY_TOP}h-10z`} fill={DARK} />
      <path d={`M2 ${roof - 5}h296v8H2z`} fill="#46528f" />
      <path d={`M2 ${roof + 1}h296v2H2z`} fill={BAND} />

      {/* 이름판 */}
      <path d={`M88 ${roof - 5}v-6M212 ${roof - 5}v-6`} stroke={DARK} strokeWidth="4" />
      <rect x="66" y={roof - 38} width="168" height="29" rx="5" fill="#fff" />
      <rect x="68.5" y={roof - 35.5} width="163" height="24" rx="3" fill="#c62839" />
      <text
        x="150"
        y={roof - 17}
        textAnchor="middle"
        fill="#fff"
        fontSize="18"
        fontFamily="var(--font-jua), system-ui, sans-serif"
      >
        {today && monthCount > 0 ? `이번 달 칼퇴 ${monthCount}번` : "딴짓빌딩"}
      </text>

      {/* 요일 */}
      {WEEKDAYS.map((weekday, column) => (
        <text
          key={weekday}
          x={LEFT + column * COLUMN + COLUMN / 2}
          y={top - 4}
          textAnchor="middle"
          fill="#c8cff2"
          fontSize="13"
          fontFamily="var(--font-jua), system-ui, sans-serif"
        >
          {weekday}
        </text>
      ))}

      {weeks.map((week, row) => (
        <g key={row}>
          <path d={`M8 ${top + (row + 1) * FLOOR - 1}h274`} stroke={BAND} strokeWidth="2" />
          {week.map((date, column) => {
            const x = LEFT + column * COLUMN + 5;
            const y = top + row * FLOOR + 4;
            // 이 달이 아닌 칸은 창문 없는 벽
            if (today && !date) {
              return <rect key={column} x={x} y={y} width="26" height="28" rx="1.5" fill="#242c5e" />;
            }
            return <Pane key={column} x={x} y={y} state={stateOf(date)} day={Number(date?.slice(8) ?? 0)} />;
          })}
        </g>
      ))}

      <Lobby />
    </svg>
  );
}
