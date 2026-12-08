export type Position = "골키퍼" | "수비수" | "미드필더" | "공격수";

export interface Player {
  /** Wikidata 항목 번호 */
  id: string;
  /** 화면에 보이는 한국어 이름 */
  name: string;
  /** 정답으로 함께 받는 다른 표기 */
  aliases: string[];
  nationality: string;
  positions: Position[];
  /** YYYY-MM-DD */
  birthDate: string;
  team: string;
}
