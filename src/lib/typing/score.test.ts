import assert from "node:assert/strict";
import { test } from "vitest";
import { SENTENCES } from "../../content/typing/sentences.ts";
import { keysOf } from "./hangul.ts";
import { canSubmit, charStates, isBulkInsert, pickRound, scoreAttempts } from "./score.ts";

test("자모를 두벌식 타수로 센다", () => {
  assert.deepEqual(keysOf("값"), ["ㄱ", "ㅏ", "ㅂ", "ㅅ"]);
  assert.deepEqual(keysOf("왜"), ["ㅇ", "ㅗ", "ㅐ"]);
  assert.deepEqual(keysOf("꼈 "), ["ㄲ", "ㅕ", "ㅆ", " "]);
  assert.equal(keysOf("닭고기").length, 8);
});

test("조합 중인 마지막 글자는 오타로 보지 않는다", () => {
  const last = (target: string, typed: string) => charStates(target, typed)[typed.length - 1];
  assert.equal(last("한글", "ㅎ"), "pending");
  assert.equal(last("한글", "하"), "pending");
  assert.equal(last("한글", "한"), "correct");
  assert.equal(last("하나", "한"), "pending"); // 받침이 다음 글자로 넘어가기 전
  assert.equal(last("달가", "닭"), "pending");
  assert.equal(last("과자", "고"), "pending");
  assert.equal(last("닭", "달"), "pending");
  assert.equal(last("가 나", "간"), "wrong");
  assert.equal(last("하늘", "허"), "wrong");
  // 마지막이 아니면 조합 중일 수 없다
  assert.deepEqual(charStates("하늘", "한ㄴ"), ["wrong", "pending"]);
  assert.deepEqual(charStates("하늘", ""), ["untyped", "untyped"]);
});

test("분당 타수와 정확도", () => {
  // "하늘" = 5타, 3초 → 분당 100타
  assert.deepEqual(scoreAttempts([{ target: "하늘", typed: "하늘", ms: 3000 }]), { cpm: 100, accuracy: 100 });
  assert.deepEqual(scoreAttempts([{ target: "하늘", typed: "하눌", ms: 3000 }]), { cpm: 40, accuracy: 50 });
  assert.deepEqual(scoreAttempts([{ target: "하늘", typed: "하늘늘", ms: 3000 }]), { cpm: 100, accuracy: 66 });
  assert.deepEqual(scoreAttempts([]), { cpm: 0, accuracy: 0 });
});

test("제출 조건, 붙여넣기 판정, 문장 뽑기", () => {
  assert.equal(canSubmit("가나다라마", "가나다"), false);
  assert.equal(canSubmit("가나다라마", "가나다라"), true);
  assert.equal(isBulkInsert("가", "가나"), false);
  assert.equal(isBulkInsert("", "가나다라마"), true);
  const round = pickRound(SENTENCES);
  assert.equal(new Set(round).size, 5);
});

test("문장은 100개 이상, 중복 없이 자판으로 칠 수 있는 글자만 쓴다", () => {
  assert.ok(SENTENCES.length >= 100, `${SENTENCES.length}`);
  assert.equal(new Set(SENTENCES).size, SENTENCES.length);
  for (const sentence of SENTENCES) {
    assert.match(sentence, /^[가-힣]+(,? [가-힣]+)*[.?!]$/, sentence);
    assert.equal(sentence, sentence.normalize("NFC"));
    assert.ok(sentence.length >= 15 && sentence.length <= 40, sentence);
  }
});
