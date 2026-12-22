import assert from "node:assert/strict";
import { test } from "vitest";
import { SENTENCES } from "../../content/typing/sentences.ts";
import { keysOf } from "./hangul.ts";
import {
  canSubmit,
  charStates,
  isBlockedInput,
  isComplete,
  judge,
  MAX_CPM,
  pickRound,
  remember,
  ROUND_SIZE,
  scoreAttempts,
} from "./score.ts";

test("자모를 두벌식 타수로 센다", () => {
  assert.deepEqual(keysOf("값"), ["ㄱ", "ㅏ", "ㅂ", "ㅅ"]);
  assert.deepEqual(keysOf("왜"), ["ㅇ", "ㅗ", "ㅐ"]);
  assert.deepEqual(keysOf("꼈 "), ["ㄲ", "ㅕ", "ㅆ", " "]);
  assert.equal(keysOf("닭고기").length, 8);
});

test("한글을 조합하는 동안에는 한 번도 틀린 것으로 칠하지 않는다", () => {
  // 두벌식: 받침이 다음 글자의 첫소리로 넘어가는 중간 모습까지
  for (const typed of ["ㅎ", "하", "한", "하느", "하늘", "하늘ㅇ", "하늘으", "하늘은"]) {
    assert.ok(!charStates("하늘은", typed).includes("wrong"), typed);
  }
  // 천지인: 가운뎃점과 획을 더하며 다른 글자를 거친다
  for (const typed of ["ㅇ", "ㅇㆍ", "ㅇᆢ", "어", "언", "얻", "언ㅈ", "언ㅣ", "언자", "언제"]) {
    assert.ok(!charStates("언제", typed).includes("wrong"), typed);
  }
});

test("다음 글자로 넘어가면 앞 글자의 오타를 칠한다", () => {
  assert.deepEqual(charStates("하늘", "허"), ["pending", "untyped"]);
  assert.deepEqual(charStates("하늘", "허ㄴ"), ["wrong", "pending"]);
  assert.deepEqual(charStates("하늘", "하"), ["correct", "untyped"]);
  assert.deepEqual(charStates("하늘", ""), ["untyped", "untyped"]);
  // 조합할 것이 없는 글자는 바로 안다
  assert.deepEqual(charStates("하늘", "하 "), ["correct", "wrong"]);
  // 맥에서 쓰는 풀어쓴 한글도 같은 글자다
  assert.deepEqual(charStates("하늘", "하늘".normalize("NFD")), ["correct", "correct"]);
});

test("끝 부호까지 똑같이 쳤을 때만 저절로 넘어간다", () => {
  assert.equal(isComplete("하늘이다.", "하늘이다"), false);
  assert.equal(isComplete("하늘이다.", "하늘이다."), true);
  assert.equal(isComplete("하늘이다.", "하늘이댜."), false);
});

test("분당 타수와 정확도", () => {
  // "하늘" = 5타, 3초 → 분당 100타
  assert.deepEqual(scoreAttempts([{ target: "하늘", typed: "하늘", ms: 3000 }]), { cpm: 100, accuracy: 100 });
  assert.deepEqual(scoreAttempts([{ target: "하늘", typed: "하눌", ms: 3000 }]), { cpm: 40, accuracy: 50 });
  assert.deepEqual(scoreAttempts([{ target: "하늘", typed: "하늘늘", ms: 3000 }]), { cpm: 100, accuracy: 66 });
  assert.deepEqual(scoreAttempts([]), { cpm: 0, accuracy: 0 });
});

test("한 글자를 빠뜨려도 그 글자만 틀린 것으로 센다", () => {
  assert.equal(scoreAttempts([{ target: "가나다라마바사아자차", typed: "가다라마바사아자차", ms: 3000 }]).accuracy, 90);
  assert.equal(scoreAttempts([{ target: "가나다라마바사아자차", typed: "가나나다라마바사아자차", ms: 3000 }]).accuracy, 90);
});

test("정확도 80% 미만이거나 사람 손보다 빠르면 기록으로 남기지 않는다", () => {
  assert.equal(judge({ cpm: 300, accuracy: 80 }), "ok");
  assert.equal(judge({ cpm: 300, accuracy: 79 }), "sloppy");
  assert.equal(judge({ cpm: MAX_CPM, accuracy: 100 }), "ok");
  assert.equal(judge({ cpm: MAX_CPM + 1, accuracy: 100 }), "tooFast");
  const mash = SENTENCES.slice(0, 3).map((target) => ({ target, typed: "ㅁ".repeat(target.length), ms: 2000 }));
  assert.equal(judge(scoreAttempts(mash)), "sloppy");
});

test("붙여넣기, 끌어다 놓기, 한꺼번에 들어온 글을 막는다", () => {
  for (const type of ["insertFromPaste", "insertFromDrop", "insertFromYank", "insertReplacementText"]) {
    assert.equal(isBlockedInput(type, "가", "가나"), true, type);
  }
  assert.equal(isBlockedInput(undefined, "", "가나다라마"), true);
  assert.equal(isBlockedInput("insertCompositionText", "가", "가나"), false);
  assert.equal(isBlockedInput("insertText", "가", "가나"), false);
  assert.equal(isBlockedInput("deleteContentBackward", "가나다라마바", ""), false);
});

test("80%는 쳐야 넘길 수 있다", () => {
  assert.equal(canSubmit("가나다라마", "가나다"), false);
  assert.equal(canSubmit("가나다라마", "가나다라"), true);
});

test("최근에 나온 문장을 빼고 겹치지 않게 뽑는다", () => {
  for (let i = 0; i < 50; i += 1) {
    const round = pickRound(8, [0, 1, 2, 3, 4]);
    assert.deepEqual([...round].sort(), [5, 6, 7]);
  }
  assert.equal(new Set(pickRound(4, [0, 1, 2, 3])).size, ROUND_SIZE);
  assert.deepEqual(remember([1, 2, 3], [4, 5, 6], 5), [2, 3, 4, 5, 6]);
});

test("문장은 120개 이상, 중복 없이 자판으로 칠 수 있는 글자만 쓴다", () => {
  assert.ok(SENTENCES.length >= 120, `${SENTENCES.length}`);
  assert.equal(new Set(SENTENCES).size, SENTENCES.length);
  for (const sentence of SENTENCES) {
    assert.match(sentence, /^[가-힣]+(,? [가-힣]+)*[.?!]$/, sentence);
    assert.equal(sentence, sentence.normalize("NFC"));
    assert.ok(sentence.length >= 18 && sentence.length <= 40, sentence);
  }
});

test("비슷한 틀의 문장이 없다: 첫 두 낱말과 마지막 두 낱말이 겹치지 않는다", () => {
  const parts = SENTENCES.map((sentence) => sentence.split(" "));
  for (const cut of [(w: string[]) => w.slice(0, 2), (w: string[]) => w.slice(-2)]) {
    const seen = parts.map((words) => cut(words).join(" "));
    assert.deepEqual(seen.filter((part, i) => seen.indexOf(part) !== i), []);
  }
});
