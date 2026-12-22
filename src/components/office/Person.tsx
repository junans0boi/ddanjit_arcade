/**
 * 사무실 그림은 모두 56×56 칸 하나를 채우는 SVG다.
 * HTML에서는 className으로, 다른 SVG 안에서는 x·y·width·height로 크기와 자리를 정한다.
 * 꾸밈이라 낭독기에는 숨긴다. 뜻은 쓰는 화면이 글로 적는다.
 */
export type OfficeSvgProps = Omit<React.SVGProps<SVGSVGElement>, "viewBox" | "children">;

export type Role = "me" | "boss" | "staff";
export type Facing = "up" | "down" | "left" | "right";

const INK = "#1e2550";
const SKIN = "#ffd9b8";

/** 직급은 옷과 넥타이, 머리색으로만 구분한다. */
const LOOK: Record<Role, { suit: string; tie: string; hair: string }> = {
  me: { suit: "#3b7cff", tie: "#ffd23f", hair: "#3a2a22" },
  boss: { suit: "#4a4f63", tie: "#ff4d5e", hair: "#a9adb8" },
  staff: { suit: "#2f9c8a", tie: "#ffffff", hair: "#5a3825" },
};

export interface PersonProps extends Omit<OfficeSvgProps, "role" | "color"> {
  role: Role;
  /** 보는 방향. 기본은 앞(down) */
  facing?: Facing;
  /** 옷 색. 여러 직원을 구분할 때 쓴다. */
  color?: string;
  /** 손에 가방을 든 모습 */
  hasBag?: boolean;
  /** 다리를 움직인다. 멈춤 상태에서는 끈다. */
  walking?: boolean;
}

export function Person({ role, facing = "down", color, hasBag = false, walking = false, ...svg }: PersonProps) {
  const look = LOOK[role];
  const suit = color ?? look.suit;
  const side = facing === "left" || facing === "right";
  const step = walking ? "animate-step" : undefined;

  return (
    <svg viewBox="0 0 56 56" aria-hidden="true" {...svg}>
      <ellipse cx="28" cy="51.5" rx="15" ry="3.5" fill="#000" opacity=".16" />
      <g transform={facing === "left" ? "translate(56 0) scale(-1 1)" : undefined} strokeLinejoin="round">
        {/* 다리와 신발 */}
        <g fill={INK}>
          <rect className={step} x={side ? 22 : 20.5} y="41" width="6.5" height="10.5" rx="2.5" />
          <rect
            className={step}
            style={walking ? { animationDelay: "-0.12s" } : undefined}
            x={side ? 28.5 : 29}
            y="41"
            width="6.5"
            height="10.5"
            rx="2.5"
          />
        </g>

        {hasBag && facing === "up" && <HandBag />}

        {/* 몸 */}
        <path
          d={side ? "M18 45V37q0-9 10-9t10 9v8q-10 3-20 0z" : "M13 45v-7q0-10 15-10t15 10v7q-15 3-30 0z"}
          fill={suit}
          stroke={INK}
          strokeWidth="1.8"
        />
        {facing === "down" && (
          <>
            <path d="M22.5 29.5 28 37l5.5-7.5q-5.5-2-11 0z" fill="#fff" />
            <path d="M28 31.5l-2.7 3 1.2 8.5 1.5 2 1.5-2 1.2-8.5z" fill={look.tie} stroke={INK} strokeWidth=".9" />
            <path d="M17.5 38v6M38.5 38v6" stroke={INK} strokeWidth="1.3" opacity=".55" />
          </>
        )}
        {side && (
          <>
            <path d="M32 29.5l5 6-.2 8.5-2.8.8z" fill="#fff" />
            <path d="M35.2 32.5l1.8 4-.3 7.5-2 .6-.7-8z" fill={look.tie} stroke={INK} strokeWidth=".8" />
            {/* 팔 */}
            <path d="M23 32q-3 6-1.5 11.5 3 1.5 5.5 0Q27.5 38 28.5 33z" fill={suit} stroke={INK} strokeWidth="1.4" />
          </>
        )}
        {facing === "up" && <path d="M28 33v12M17.5 38v6M38.5 38v6" stroke={INK} strokeWidth="1.3" opacity=".55" />}

        {hasBag && facing !== "up" && <HandBag />}

        {/* 머리 */}
        <circle cx="28" cy="18" r="13" fill={facing === "up" ? look.hair : SKIN} stroke={INK} strokeWidth="1.8" />
        {facing === "down" && (
          <>
            <path d="M15.3 19Q14 5 28 5t12.7 14q-3.7-6.5-9.7-7.5-8 4.5-15.7 7.5z" fill={look.hair} />
            <circle cx="23.2" cy="20.5" r="1.9" fill={INK} />
            <circle cx="32.8" cy="20.5" r="1.9" fill={INK} />
            <path d="M25.7 25q2.3 1.7 4.6 0" stroke={INK} strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </>
        )}
        {side && (
          <>
            <path d="M39 13.5Q35.5 5 28 5 15 5 15 18q0 6 4.5 10 3.5-3 4.5-9 8-.5 15-5.5z" fill={look.hair} />
            <ellipse cx="22" cy="20.8" rx="2" ry="2.7" fill="#f0b98f" />
            <circle cx="35.2" cy="19.3" r="2.1" fill={INK} />
            <path d="M40.5 20.5q2.5 1.2.1 2.6" fill={SKIN} stroke={INK} strokeWidth="1.3" />
            <path d="M34.5 25.5q2 .8 3.5-.3" stroke={INK} strokeWidth="1.5" strokeLinecap="round" fill="none" />
          </>
        )}
        {facing === "up" && (
          <path d="M20 24q8 5 16 0" stroke={INK} strokeWidth="1.3" opacity=".45" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}

function HandBag() {
  return (
    <g stroke={INK} strokeWidth="1.5">
      <path d="M38.5 40v-2.5h6V40" fill="none" />
      <rect x="34.5" y="39.5" width="14" height="10" rx="2" fill="#8a4bd6" />
      <path d="M34.5 43.5h14" />
      <rect x="40" y="42" width="3" height="3.5" rx=".7" fill="#ffd23f" strokeWidth=".9" />
    </g>
  );
}
