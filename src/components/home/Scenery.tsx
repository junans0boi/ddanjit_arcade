import { Person } from "@/components/office";

/** 노을 진 도시. 바닥에 붙어 넓은 화면에서는 옆으로 더 보인다. */
export function Skyline({ className }: { className?: string }) {
  const windows = (x: number, y: number, columns: number, rows: number, seed: number) =>
    Array.from({ length: columns * rows }, (_, i) => {
      if ((i * 7 + seed * 5 + (i % 3) * seed) % 5 > 1) return "";
      return `M${x + (i % columns) * 13} ${y + Math.floor(i / columns) * 17}h6v8h-6z`;
    }).join("");

  return (
    <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      {/* 산과 전망탑 */}
      <path d="M340 420q90-120 190-150 60-18 110 6 110 40 200 144z" fill="#a37bc6" />
      <path d="M592 262v-66M584 196h16M592 196v-46" stroke="#a37bc6" strokeWidth="5" />
      <path d="M578 176h28l-4 18h-20z" fill="#a37bc6" />
      {/* 먼 건물 */}
      <path
        d="M0 420V250h60v-40h70v90h50V230h90v70h50v-30h60v150zM640 420v-90h50v-60h70v-50h16v50h34v60h60v-90h70v50h40v-80h80v120h60v-70h70v-60h60v90h80v-40h110v180z"
        fill="#8a68bd"
      />
      {/* 가까운 건물 */}
      <g fill="#58509f">
        <path d="M0 420V310h110v110zM150 420V266h96v154zM270 420v-90h110v90zM410 420V296h84v124zM520 420v-64h110v64z" />
        <path d="M930 420V236h70v184zM1010 420v-86h90v86zM1150 420V286h100v134zM1270 420V232h110v188zM1390 420V300h50v120z" />
        <path d="M168 266v-22h34v22zM300 330v-16h20v16zM1300 232v-26h6v26zM1320 232v-14h40v14z" />
      </g>
      <g fill="#ffd98a" opacity=".85">
        <path d={windows(12, 326, 7, 5, 1)} />
        <path d={windows(164, 284, 6, 7, 2)} />
        <path d={windows(284, 346, 7, 4, 3)} />
        <path d={windows(422, 314, 5, 6, 4)} />
        <path d={windows(940, 254, 4, 9, 2)} />
        <path d={windows(1022, 350, 6, 4, 1)} />
        <path d={windows(1164, 304, 6, 6, 3)} />
        <path d={windows(1284, 250, 7, 9, 4)} />
      </g>
    </svg>
  );
}

export function Sun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <circle cx="100" cy="100" r="98" fill="#ffd9a0" opacity=".18" />
      <circle cx="100" cy="100" r="72" fill="#ffd9a0" opacity=".28" />
      <circle cx="100" cy="100" r="46" fill="#ffe7b8" />
    </svg>
  );
}

export function Clouds({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className={className}>
      <g fill="#fff">
        <path d="M130 150h150a17 17 0 0 0 0-34h-14a32 32 0 0 0-60-8 26 26 0 0 0-40 8h-36a17 17 0 0 0 0 34z" opacity=".2" />
        <path d="M560 96h120a14 14 0 0 0 0-28h-20a26 26 0 0 0-48-4 20 20 0 0 0-30 4h-22a14 14 0 0 0 0 28z" opacity=".24" />
        <path d="M820 176h110a13 13 0 0 0 0-26h-16a24 24 0 0 0-44-6 20 20 0 0 0-30 6h-20a13 13 0 0 0 0 26z" opacity=".28" />
        <path d="M1240 120h140a16 16 0 0 0 0-32h-22a30 30 0 0 0-56-4 24 24 0 0 0-36 4h-26a16 16 0 0 0 0 32z" opacity=".2" />
      </g>
      {/* 초저녁 별 */}
      <g fill="#fff" opacity=".75">
        {[[60, 60], [330, 40], [470, 120], [610, 28], [700, 130], [762, 44], [856, 74], [890, 24], [1060, 60], [1190, 34], [1400, 40]].map(
          ([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.8" />
          ),
        )}
      </g>
      <path
        d="M716 172q7-8 13 0 6-8 13 0M752 186q5-6 10 0 5-6 10 0M690 192q5-6 10 0 5-6 10 0"
        stroke="#2a3163"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/** 건물 앞 길. 가로등과 나무 */
export function Street() {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-11 bg-[#2b2f63]">
      <div className="h-3 bg-[#8d83b8]" />
      <div className="h-1 bg-[#5f5a94]" />
      <div className="mx-auto mt-3 h-1 w-full bg-[repeating-linear-gradient(90deg,#ffd98a_0_28px,transparent_28px_60px)] opacity-70" />
      <svg viewBox="0 0 40 130" className="absolute bottom-8 left-1 h-28 lg:left-[46%] lg:h-44">
        <circle cx="29" cy="22" r="17" fill="#ffe9a8" opacity=".3" />
        <path d="M10 130V24q0-12 10-12h6" stroke="#1a2050" strokeWidth="4" fill="none" />
        <path d="M22 10h14l-3 8h-8z" fill="#1a2050" />
        <path d="M25 18h8q-1 5-4 5t-4-5z" fill="#fff3c9" />
        <path d="M5 130v-6h10v6z" fill="#1a2050" />
      </svg>
      <svg viewBox="0 0 70 110" className="absolute right-[-22px] bottom-8 h-24 lg:right-3 lg:h-40">
        <path d="M35 110V60M35 84l12-12" stroke="#5b3a3a" strokeWidth="6" strokeLinecap="round" />
        <circle cx="35" cy="34" r="26" fill="#1d7a52" />
        <circle cx="18" cy="48" r="17" fill="#1d7a52" />
        <circle cx="53" cy="48" r="17" fill="#1d7a52" />
        <circle cx="29" cy="27" r="14" fill="#2fa36b" />
        <circle cx="50" cy="42" r="8" fill="#2fa36b" />
      </svg>
    </div>
  );
}

/** 건물 앞을 지나 먼저 퇴근하는 사람들. 건물보다 나중에 그린다. */
export function Passersby() {
  return (
    <>
      <Person role="staff" facing="left" hasBag className="absolute bottom-5 left-[13%] size-12 lg:left-[52%] lg:size-18" />
      <Person
        role="staff"
        color="#e8694a"
        facing="right"
        className="absolute right-[12%] bottom-5 size-12 lg:right-[17%] lg:size-18"
      />
    </>
  );
}
