/** 답을 마치자마자 돌려주는 한마디. 집계와 상관없는 말만 한다. 성격을 단정하거나 놀리지 않는다. */
export interface Reaction {
  title: string;
  line: string;
}

/** 다수도 나와 같을 거라고 본 사람 */
export const SAME: readonly Reaction[] = [
  { title: "나만 이런 거 아니죠?", line: "아니라고 믿고 갑니다." },
  { title: "대세에 탑승했어요", line: "이 배가 맞는지는 내일 알아요." },
  { title: "이건 상식이죠", line: "상식이 몇 명 편인지 내일 봐요." },
  { title: "다들 그렇잖아요", line: "다들이 누구인지 내일 공개해요." },
  { title: "만장일치를 예상했어요", line: "회의라면 벌써 끝났을 텐데요." },
  { title: "내가 곧 여론이에요", line: "표본은 아직 한 명이지만요." },
  { title: "의심이 하나도 없네요", line: "그 확신, 내일 0시까지 유효해요." },
];

/** 다수는 나와 다를 거라고 본 사람 */
export const DIFFERENT: readonly Reaction[] = [
  { title: "알면서 반대로 갔어요", line: "눈치는 챘지만 마음은 안 바꿨네요." },
  { title: "소수 의견 접수했어요", line: "회의록에는 안 남길게요." },
  { title: "남들은 남들이고요", line: "나는 나대로 골랐어요." },
  { title: "혼자일 각오를 했어요", line: "생각보다 동지가 많을지도 몰라요." },
  { title: "분위기는 읽었어요", line: "읽기만 하고 따르지는 않았네요." },
  { title: "다들 틀렸다고 봤어요", line: "누가 다들인지는 내일 알아요." },
  { title: "나만 다를 것 같죠?", line: "그렇게 생각한 사람이 또 있을걸요." },
];
