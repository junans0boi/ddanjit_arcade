/**
 * 재미의 조건(quality.ts)에 맞는 씨앗을 찾아 출력한다. 앱에서는 쓰지 않는다.
 * node src/lib/kaltoe/pick-seeds.ts <요일 0~6> <개수>
 */
import { layOut } from "./layout.ts";
import { isGood, LEVELS } from "./quality.ts";

const weekday = Number(process.argv[2]);
const count = Number(process.argv[3]);
const level = LEVELS[weekday];
const seeds: number[] = [];

// 요일끼리 같은 씨앗을 쓰지 않게 7씩 건너뛴다.
for (let seed = weekday + 1; seeds.length < count; seed += 7) {
  const puzzle = layOut(seed, level.guards);
  if (puzzle && isGood(puzzle, level)) seeds.push(seed);
}
console.log(seeds.join(" "));
