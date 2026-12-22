import styles from "./salary.module.css";

/** 살아 움직이는 금액. 소수 둘째 자리까지 보여 줘서 1초에 몇 원인 월급도 멈춰 보이지 않는다. */
export function RollingWon({ value, live }: { value: number; live: boolean }) {
  const [whole, cents] = (Math.floor(value * 100) / 100).toFixed(2).split(".");
  const text = Number(whole).toLocaleString("ko-KR");
  // 길면 글자를 줄여 한 줄에 둔다.
  const size = text.length <= 7 ? "text-6xl" : text.length <= 10 ? "text-5xl" : "text-3xl";

  return (
    <p className={`font-display leading-none whitespace-nowrap ${size}`}>
      <span className="sr-only">{text}원</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {[...text].map((char, i) => {
          // 자릿수가 늘어도 오른쪽부터 센 자리는 그대로다.
          const place = text.length - i;
          return char === "," ? (
            <span key={`c${place}`}>,</span>
          ) : (
            <span key={place} className="inline-block w-[0.62em] text-center">
              <span key={char} className={live ? styles.digit : undefined}>
                {char}
              </span>
            </span>
          );
        })}
        {live && (
          <span className="flex text-[0.45em] text-muted">
            .
            {[...cents].map((char, i) => (
              <span key={i} className="inline-block w-[0.62em] text-center">
                {char}
              </span>
            ))}
          </span>
        )}
        <span className="ml-1 text-[0.5em]">원</span>
      </span>
    </p>
  );
}
