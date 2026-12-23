import assert from "node:assert/strict";
import { test } from "vitest";
import { EMPTY_SETUP, numbered, parseRoster, parseSetup, rememberRoster, tagNames } from "./roster.ts";

test("줄바꿈과 쉼표로 나누고 빈 줄은 버린다", () => {
  const roster = parseRoster("민수\n\n  지현 , 도윤,,\r\n   \n서연，하준、유나\n");
  assert.deepEqual(roster.names, ["민수", "지현", "도윤", "서연", "하준", "유나"]);
  assert.equal(roster.error, null);
});

test("같은 이름은 숫자를 붙여 구분하고, 붙인 이름끼리도 겹치지 않는다", () => {
  const roster = parseRoster("민수\n민수2\n민수\n민수");
  assert.deepEqual(roster.names, ["민수", "민수2", "민수3", "민수4"]);
  assert.equal(new Set(roster.names).size, 4);
  assert.equal(roster.renamed, true);
  assert.equal(parseRoster("민수\n지현").renamed, false);
});

test("긴 이름은 여덟 글자로 줄이고, 줄인 뒤 같아져도 구분한다", () => {
  const roster = parseRoster("가나다라마바사아자차카\n가나다라마바사아타파하");
  assert.deepEqual(roster.names, ["가나다라마바사아", "가나다라마바사아2"]);
  assert.equal(roster.cut, true);
  // 이어 붙인 그림 글자는 한 글자로 센다.
  assert.deepEqual(parseRoster("👨‍👩‍👧‍👦👨‍👩‍👧‍👦\n나").names, ["👨‍👩‍👧‍👦👨‍👩‍👧‍👦", "나"]);
});

test("보이지 않는 글자만 있는 줄은 빈 줄이다", () => {
  assert.deepEqual(parseRoster("\u200b\n민수\u202e\n\ufeff지현").names, ["민수", "지현"]);
});

test("0명, 1명, 31명은 시작할 수 없고 2명, 13명, 30명은 된다", () => {
  assert.match(parseRoster("").error ?? "", /2명/);
  assert.match(parseRoster("민수").error ?? "", /한 명 더/);
  assert.match(parseRoster(numbered(31)).error ?? "", /30명.*1명/);
  assert.match(parseRoster(numbered(45)).error ?? "", /30명.*15명/);
  for (const count of [2, 12, 13, 30]) {
    assert.equal(parseRoster(numbered(count)).error, null);
    assert.equal(parseRoster(numbered(count)).names.length, count);
  }
});

test("무리 속 이름표는 세 글자까지만 적는다", () => {
  assert.deepEqual(tagNames(["민수", "30번", "박도윤 팀장", "이 대리님", "👨‍👩‍👧‍👦👨‍👩‍👧‍👦가나다"]), [
    "민수",
    "30번",
    "박도윤",
    "이 대",
    "👨‍👩‍👧‍👦👨‍👩‍👧‍👦가",
  ]);
});

test("줄인 이름표가 겹치면 끝 글자로 구분한다", () => {
  assert.deepEqual(tagNames(["김민수2", "김민수", "김민수15", "김민수25", "김민수 팀장", "김민수 대리"]), [
    "김민2",
    "김민수",
    "김15",
    "김25",
    "김민장",
    "김민리",
  ]);
  // 숫자를 붙인 서른 명도 모두 다르다.
  const thirty = parseRoster(Array.from({ length: 30 }, () => "김민수").join("\n")).names;
  assert.equal(new Set(tagNames(thirty)).size, 30);
});

test("최근 명단은 셋까지, 같은 명단은 맨 앞으로 옮긴다", () => {
  let recents: string[][] = [];
  for (const names of [["a", "b"], ["c", "d"], ["e", "f"], ["a", "b"], ["g", "h"]]) {
    recents = rememberRoster(recents, names);
  }
  assert.deepEqual(recents, [["g", "h"], ["a", "b"], ["e", "f"]]);
});

test("망가진 저장값은 버린다", () => {
  assert.equal(parseSetup(null), null);
  assert.equal(parseSetup("x"), null);
  assert.deepEqual(parseSetup({ text: 3, mode: "x", recents: [["a", "b"], [1], "z", ["혼자"]] }), {
    ...EMPTY_SETUP,
    recents: [["a", "b"]],
  });
  assert.deepEqual(parseSetup({ text: "a\nb", mode: "first", recents: [] }), {
    text: "a\nb",
    mode: "first",
    recents: [],
    last: null,
  });
});

test("마지막 경주는 명단과 표가 맞을 때만 되살린다", () => {
  const last = { names: ["a", "b", "c"], ticket: { mode: "last", order: [2, 0, 1], seed: 9, at: 1 } };
  assert.deepEqual(parseSetup({ last })?.last, last);
  assert.equal(parseSetup({ last: { ...last, names: ["a", "b"] } })?.last, null);
  assert.equal(parseSetup({ last: { names: last.names } })?.last, null);
  assert.equal(parseSetup({ last: "x" })?.last, null);
  // 예전에 저장한 값에는 마지막 경주가 없다.
  assert.equal(parseSetup({ text: "a", mode: "last", recents: [] })?.last, null);
});

test("30명 명단도 최근 명단에 남는다", () => {
  const names = parseRoster(numbered(30)).names;
  assert.deepEqual(parseSetup({ recents: [names] })?.recents, [names]);
});
