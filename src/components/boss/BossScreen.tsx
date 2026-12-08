/**
 * 보스 화면의 내용. 평범한 회색 표 하나뿐이다.
 * 사이트 이름, 게임 흔적, 광고, 링크를 넣지 않는다. 특정 회사 프로그램의 모양도 따라 하지 않는다.
 */
const COLUMNS = ["구분", "1분기", "2분기", "3분기", "4분기", "합계"];

const ROWS = Array.from({ length: 40 }, (_, row) => {
  // 매번 같은 숫자가 나오게 행·열 번호로만 만든다.
  const values = [0, 1, 2, 3].map((column) => 1200 + ((row * 37 + column * 113 + row * column * 7) % 8700));
  return {
    label: `항목 ${String(row + 1).padStart(2, "0")}`,
    values: [...values, values.reduce((sum, value) => sum + value, 0)],
  };
});

const CELL = "border border-[#c4c4c4] px-2 py-1.5";

export function BossScreen() {
  return (
    <table className="w-full border-collapse text-xs tabular-nums sm:text-sm">
      <thead className="bg-[#d9d9d9]">
        <tr>
          {COLUMNS.map((column) => (
            <th key={column} scope="col" className={`${CELL} font-semibold`}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row.label} className="even:bg-[#e9e9e9]">
            <th scope="row" className={`${CELL} text-left font-normal`}>
              {row.label}
            </th>
            {row.values.map((value, column) => (
              <td key={column} className={`${CELL} text-right`}>
                {value.toLocaleString("ko-KR")}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
