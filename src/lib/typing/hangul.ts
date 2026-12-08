/** 두벌식 자판 기준으로 글자를 누르는 순서대로 푼다. Shift는 타수로 세지 않는다. */

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];

/** 두 번 눌러 만드는 자모 */
const COMPOUND: Record<string, string> = {
  ㅘ: "ㅗㅏ", ㅙ: "ㅗㅐ", ㅚ: "ㅗㅣ", ㅝ: "ㅜㅓ", ㅞ: "ㅜㅔ", ㅟ: "ㅜㅣ", ㅢ: "ㅡㅣ",
  ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ", ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ",
  ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ",
};

const SYLLABLE_BASE = 0xac00;
const SYLLABLE_COUNT = 11172;

export function keysOf(text: string): string[] {
  const keys: string[] = [];
  for (const char of text) {
    const code = char.charCodeAt(0) - SYLLABLE_BASE;
    const jamo =
      code >= 0 && code < SYLLABLE_COUNT
        ? [CHO[Math.floor(code / 588)], JUNG[Math.floor((code % 588) / 28)], JONG[code % 28]]
        : [char];
    for (const part of jamo) keys.push(...(COMPOUND[part] ?? part));
  }
  return keys;
}
