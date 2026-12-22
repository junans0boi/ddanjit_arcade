import assert from "node:assert/strict";
import { test } from "vitest";
import { detectSource, parseHit, slugFromPath } from "./events.ts";
import { openDb } from "../server/db.ts";
import { readMetrics, recordHit } from "../server/metrics.ts";

test("주소에서 이름만 남긴다", () => {
  assert.equal(slugFromPath("/"), "home");
  assert.equal(slugFromPath("/kaltoe/secret/x"), "kaltoe");
  assert.equal(slugFromPath("/lunch/AbC123"), "other", "없앤 콘텐츠");
  assert.equal(slugFromPath("/liar/rules"), "liar");
  assert.equal(slugFromPath("/privacy"), "privacy");
  assert.equal(slugFromPath("/unknown/secret"), "other");
});

test("유입 분류", () => {
  const source = (referrer: string, ua = "Mozilla/5.0") => detectSource(referrer, ua, "ddanjit.example");
  assert.equal(source("", "Mozilla/5.0 Instagram 300.0"), "instagram");
  assert.equal(source("", "Mozilla/5.0 KAKAOTALK 10.0"), "kakao");
  assert.equal(source("https://l.instagram.com/?u=x"), "instagram");
  assert.equal(source("https://www.google.co.kr/"), "search");
  assert.equal(source("https://m.search.naver.com/search.naver?query=x"), "search");
  assert.equal(source("https://mail.naver.com/"), "other");
  assert.equal(source(""), "direct");
  assert.equal(source("https://ddanjit.example/about"), "direct");
});

test("본문 검사", () => {
  const hit = { event: "start", slug: "liar", source: "direct" };
  assert.deepEqual(parseHit(hit), hit);
  assert.equal(parseHit({ ...hit, event: "click" }), null);
  assert.equal(parseHit({ ...hit, source: "x" }), null);
  for (const slug of ["lunch", "quiz", "없음", "1999-01-01", "liar/abc", "", null]) {
    assert.equal(parseHit({ ...hit, slug }), null, String(slug));
  }
});

test("게임 이벤트는 게임 이름으로만, 방문 이벤트는 화면 이름으로 받는다", () => {
  const source = "direct";
  assert.equal(parseHit({ event: "complete", slug: "home", source }), null);
  assert.equal(parseHit({ event: "share", slug: "other", source }), null);
  assert.ok(parseHit({ event: "first", slug: "home", source }));
  assert.ok(parseHit({ event: "return7", slug: "kaltoe", source }));
});

test("KST 날짜별로 횟수만 더한다", () => {
  const db = openDb(":memory:");
  const hit = { event: "pageview", slug: "home", source: "direct" } as const;
  recordHit(db, hit, new Date("2026-12-19T14:00:00Z"));
  recordHit(db, hit, new Date("2026-12-19T14:30:00Z"));
  recordHit(db, hit, new Date("2026-12-19T15:00:00Z"));
  assert.deepEqual(readMetrics(db, "2026-12-19").map((r) => [r.day, r.count]), [
    ["2026-12-19", 2],
    ["2026-12-20", 1],
  ]);
  assert.equal(readMetrics(db, "2026-12-20").length, 1);
});
