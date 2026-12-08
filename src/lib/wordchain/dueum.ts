/** 두음법칙(D17). 앞 단어의 끝 글자를 바꿔 읽는 한 방향만 허용한다. 예: 력 → 역, 락 → 낙 */

const BASE = 0xac00;
const LAST = 0xd7a3;
const VOWELS = 21;
const FINALS = 28;

const NIEUN = 2;
const RIEUL = 5;
const IEUNG = 11;

// 중성 번호: ㅏ0 ㅐ1 ㅑ2 ㅒ3 ㅓ4 ㅔ5 ㅕ6 ㅖ7 ㅗ8 ㅘ9 ㅙ10 ㅚ11 ㅛ12 ㅜ13 ㅝ14 ㅞ15 ㅟ16 ㅠ17 ㅡ18 ㅢ19 ㅣ20
/** ㄴ·ㄹ이 ㅇ으로 바뀌는 모음: ㅑ ㅕ ㅖ ㅛ ㅠ ㅣ */
const Y_VOWELS = [2, 6, 7, 12, 17, 20];
/** ㄹ이 ㄴ으로 바뀌는 모음: ㅏ ㅐ ㅗ ㅚ ㅜ ㅡ */
const N_VOWELS = [0, 1, 8, 11, 13, 18];

/** 이 글자로 끝났을 때 다음 단어가 시작할 수 있는 글자들. 원래 글자가 맨 앞이다. */
export function startSyllables(syllable: string): string[] {
  const code = syllable.charCodeAt(0);
  if (code < BASE || code > LAST) return [syllable];

  const offset = code - BASE;
  const initial = Math.floor(offset / (VOWELS * FINALS));
  const vowel = Math.floor(offset / FINALS) % VOWELS;
  const rest = offset % (VOWELS * FINALS);

  let changed: number | undefined;
  if ((initial === RIEUL || initial === NIEUN) && Y_VOWELS.includes(vowel)) changed = IEUNG;
  else if (initial === RIEUL && N_VOWELS.includes(vowel)) changed = NIEUN;

  if (changed === undefined) return [syllable];
  return [syllable, String.fromCharCode(BASE + changed * VOWELS * FINALS + rest)];
}
