import assert from "node:assert/strict";
import { test } from "vitest";
import { drawOrder } from "./draw.ts";
import { MAX_SECONDS, MAX_SPREAD, MIN_SECONDS, planRace, type RacePlan, review, seededRandom, STEP } from "./plan.ts";
import { rateAt, realSeconds, sampleTrack } from "./playback.ts";
import { MAX_RUNNERS, type PickMode } from "./roster.ts";

/** 인원과 뽑기 방식마다 여러 판 */
const plans: { plan: RacePlan; order: number[]; label: string }[] = [];
for (let count = 2; count <= MAX_RUNNERS; count++) {
  for (const mode of ["last", "first"] as PickMode[]) {
    // 13명부터는 한 판이 무거워 판 수를 줄인다.
    for (let seed = 0; seed < (count <= 12 ? 12 : 4); seed++) {
      const order = drawOrder(count);
      plans.push({ order, label: `${count}명 ${mode} ${seed}`, plan: planRace(order, mode, seededRandom(seed * 97 + count)) });
    }
  }
}

test("달린 끝 순위는 추첨한 순위와 항상 같다", () => {
  for (const { plan, order, label } of plans) {
    const byFinish = plan.finish.map((_, i) => i).sort((a, b) => plan.finish[a] - plan.finish[b]);
    assert.deepEqual(byFinish, order, label);
    assert.deepEqual(plan.order, order, label);
    assert.equal(plan.picked, plan.mode === "last" ? order.at(-1) : order[0], label);
    // 화면에 그리는 위치로도 그 시각에 결승선을 지난다.
    plan.finish.forEach((time, runner) => {
      assert.ok(sampleTrack(plan.tracks[runner], time - STEP, STEP) < plan.length, label);
      assert.ok(sampleTrack(plan.tracks[runner], time + STEP, STEP) >= plan.length, label);
    });
  }
});

test("화면에서 20~35초가 걸리고, 모두 한 화면에 들어온다", () => {
  for (const { plan, label } of plans) {
    const result = review(plan, plan.mode);
    assert.ok(result.seconds >= MIN_SECONDS && result.seconds <= MAX_SECONDS, `${label}: ${result.seconds}초`);
    assert.ok(result.spread <= MAX_SPREAD, `${label}: ${result.spread}`);
  }
});

test("마지막 5초까지 뽑힐 사람이 분명하지 않다", () => {
  let flips = 0;
  for (const { plan, label } of plans) {
    const { lastChange, distance, gap } = review(plan, plan.mode);
    assert.ok(lastChange <= 5 || distance <= 30, `${label}: ${lastChange}초 전, ${distance}`);
    assert.ok(gap >= 0.05, `${label}: 맨눈으로 가릴 수 있어야 한다 ${gap}`);
    if (lastChange <= 5) flips++;
  }
  assert.ok(flips / plans.length > 0.6, "막판에 자주 뒤집힌다");
  assert.ok(flips < plans.length, "늘 뒤집히면 지금 꼴찌가 안전하다는 뜻이 된다");
});

test("속도는 이유가 있을 때만 크게 바뀌고, 순간 이동은 없다", () => {
  for (const { plan, label } of plans) {
    plan.tracks.forEach((track, runner) => {
      for (let s = 1; s * STEP < plan.finish[runner]; s++) {
        const now = s * STEP;
        const speed = (track[s] - track[s - 1]) / STEP;
        assert.ok(speed < 420 && speed > -170, `${label}: ${speed}`);
        if (speed > 110 || now < 1.2) continue;
        const cause =
          plan.events.some((e) => e.runner === runner && now >= e.start && now <= e.end + 0.6) ||
          [plan.boss, plan.blackout].some((e) => e && now >= e.start && now <= e.end + 1) ||
          (plan.light && now >= plan.light.red && now <= plan.light.green + 1);
        assert.ok(cause, `${label}: ${now.toFixed(2)}초에 이유 없이 느려졌다 (${speed.toFixed(0)})`);
      }
    });
  }
});

test("판마다 사건과 전개가 다르다", () => {
  const six = Array.from({ length: 40 }, (_, seed) => planRace([0, 1, 2, 3, 4, 5], "last", seededRandom(seed)));
  const signature = (p: RacePlan) => [p.boss ? "b" : "", p.blackout ? "d" : "", p.light ? "l" : "", p.sky].join();
  assert.ok(new Set(six.map(signature)).size >= 10);
  assert.ok(new Set(six.flatMap((p) => p.events.map((e) => e.line))).size >= 25);
  for (const p of six) assert.ok(p.events.length >= 4);
});

test("30명이어도 한 판을 만드는 데 오래 걸리지 않는다", () => {
  const order = Array.from({ length: MAX_RUNNERS }, (_, i) => i);
  planRace(order, "last", seededRandom(1));
  const started = performance.now();
  for (let seed = 0; seed < 10; seed++) planRace(order, seed % 2 ? "last" : "first", seededRandom(seed + 50));
  // 출발을 누른 손가락이 기다리는 시간이다. 개발 기기에서 한 판 평균 0.03초쯤.
  assert.ok((performance.now() - started) / 10 < 400);
});

test("같은 씨앗이면 같은 판이다", () => {
  const make = () => planRace([2, 0, 1], "first", seededRandom(5));
  assert.deepEqual(make(), make());
});

test("느린 화면은 승부가 갈리는 때에만 걸리고 시간 계산과 맞는다", () => {
  assert.equal(rateAt(5, 20), 1);
  assert.ok(rateAt(20, 20) < 0.4);
  let t = 0;
  let real = 0;
  while (t < 22) {
    t += rateAt(t, 20) / 1000;
    real += 1 / 1000;
  }
  assert.ok(Math.abs(real - realSeconds(0, 22, 20)) < 0.02);
});
