/** 방문 집계 조회. 사용: npm run stats -- [일수=14] */
import { gameRates, percent, returnRate } from "../src/lib/analytics/rates.ts";
import { dbPath, openDb } from "../src/lib/server/db.ts";
import { type MetricRow, readMetrics } from "../src/lib/server/metrics.ts";
import { kstDate } from "../src/lib/time.ts";

const days = Number(process.argv[2] ?? 14);
if (!Number.isInteger(days) || days < 1) {
  console.error("사용: npm run stats -- [일수]");
  process.exit(1);
}

const since = kstDate(new Date(Date.now() - (days - 1) * 24 * 60 * 60 * 1000));
const rows = readMetrics(openDb(dbPath()), since);

/** keys가 같은 행을 묶고 이벤트를 열로 펼친다. */
function summarize(keys: (keyof MetricRow)[]) {
  const groups = new Map<string, Record<string, string | number>>();
  for (const row of rows) {
    const id = keys.map((key) => row[key]).join("|");
    let group = groups.get(id);
    if (!group) {
      group = Object.fromEntries(keys.map((key) => [key, row[key]]));
      Object.assign(group, { pageview: 0, first: 0, return7: 0, start: 0, complete: 0, save: 0, share: 0 });
      groups.set(id, group);
    }
    group[row.event] = Number(group[row.event] ?? 0) + row.count;
  }
  return [...groups.values()];
}

console.log(`${dbPath()} — ${since}부터 ${days}일 (KST)`);
if (rows.length === 0) {
  console.log("집계가 없습니다.");
} else {
  console.log("\n날짜별");
  console.table(summarize(["day"]));
  console.log("콘텐츠별");
  console.table(summarize(["slug"]));
  console.log("유입별");
  console.table(summarize(["source"]));

  // 판단 기준은 docs/plan.md의 "성공과 중단 기준"
  console.log("게임별 완주율(완료/시작)과 공유율(공유/완료)");
  console.table(
    gameRates(rows).map(({ completeRate, shareRate, ...counts }) => ({
      ...counts,
      완주율: percent(completeRate),
      공유율: percent(shareRate),
    })),
  );
  const { first, return7, rate } = returnRate(rows);
  console.log(`7일 재방문율 ${percent(rate)} (첫 방문 ${first}, 다시 옴 ${return7})`);
  console.log("최근 7일의 첫 방문자는 아직 돌아올 날이 남아 있어 실제보다 낮게 보입니다.");
}
