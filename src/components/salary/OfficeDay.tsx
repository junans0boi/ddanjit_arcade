import { Bag, Desk, ExitDoor, Person, Plant } from "@/components/office";
import type { Phase } from "@/lib/salary/earnings";

const INK = "#1e2550";
/** 시각별 창밖 하늘색. 사이는 섞는다. */
const SKY: [hour: number, rgb: [number, number, number]][] = [
  [0, [30, 42, 107]],
  [5, [42, 59, 140]],
  [7, [255, 178, 140]],
  [9, [150, 212, 255]],
  [16, [140, 200, 250]],
  [18, [255, 154, 118]],
  [19.5, [122, 95, 192]],
  [21, [30, 42, 107]],
  [24, [30, 42, 107]],
];

function skyAt(hour: number): string {
  const i = Math.max(1, SKY.findIndex(([at]) => at > hour));
  const [from, a] = SKY[i - 1];
  const [to, b] = SKY[i];
  const t = (hour - from) / (to - from);
  return `rgb(${a.map((value, k) => Math.round(value + (b[k] - value) * t)).join(" ")})`;
}

const DESK_X = 8;
const DOOR_X = 262;
const START = 58;
const END = 206;

/** 하루치 복도. 책상에서 문까지의 거리가 근무 시간이다. */
export function OfficeDay({ now, phase, progress, moving }: { now: Date; phase: Phase; progress: number; moving: boolean }) {
  const hour = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const sky = skyAt(hour);
  const dark = hour < 6 || hour >= 19;
  const here = phase === "working" || phase === "done";
  const x = START + (END - START) * progress;

  return (
    <svg viewBox="0 0 336 136" aria-hidden="true" className="w-full rounded-2xl">
      <path d="M0 0h336v104H0z" fill={here ? "#e4e9fb" : "#c5cdea"} />
      <path d="M0 92h336v44H0z" fill="#f3dfc1" />
      <path d="M0 92h336v3H0z" fill="#d8bd95" />

      {[70, 176].map((left) => (
        <g key={left} stroke={INK} strokeWidth="2">
          <rect x={left} y="10" width="58" height="36" rx="3" fill={sky} />
          {dark && (
            <path
              d={`M${left + 12} 19h.1M${left + 24} 28h.1M${left + 44} 18h.1M${left + 38} 34h.1`}
              stroke="#ffe9a8"
              strokeLinecap="round"
              strokeWidth="2.6"
            />
          )}
          <path d={`M${left + 29} 10v36`} />
        </g>
      ))}

      {/* 벽시계는 지금 시각을 가리킨다 */}
      <g transform="translate(152 28)" stroke={INK} strokeLinecap="round">
        <circle r="15" fill="#fff" strokeWidth="2.4" />
        <path d="M0-12v1.5M12 0h-1.5M0 12v-1.5M-12 0h1.5" strokeWidth="1.4" />
        <path d="M0 0v-6.5" strokeWidth="2.6" transform={`rotate(${hour * 30})`} />
        <path d="M0 0v-10" strokeWidth="1.8" transform={`rotate(${(hour % 1) * 360})`} />
        <path d="M0 2v-12" stroke="#ff4d5e" strokeWidth="1" transform={`rotate(${now.getSeconds() * 6})`} />
      </g>

      {/* 지나온 길 */}
      <path d={`M${START + 28} 124H${END + 28}`} stroke="#d8bd95" strokeWidth="4" strokeLinecap="round" />
      {here && progress > 0 && (
        <path d={`M${START + 28} 124H${x + 28}`} stroke="#27a567" strokeWidth="4" strokeLinecap="round" />
      )}

      <Desk x={DESK_X} y={62} width={56} height={56} />
      <ExitDoor x={DOOR_X} y={40} width={66} height={66} open={phase === "done"} />
      {phase === "off" && <Plant x={140} y={66} width={52} height={52} />}
      {phase === "before" && <Bag x={72} y={86} width={30} height={30} />}
      {here && <Person role="me" facing="right" hasBag={progress > 0.95} walking={moving} x={x} y={62} width={60} height={60} />}
    </svg>
  );
}
