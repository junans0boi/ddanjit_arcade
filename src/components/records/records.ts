"use client";

import { EMPTY_LEDGER, parseLedger, RECORDS_KEY, type TypingBest, withTyping } from "@/lib/records/records";
import { readStored, writeStored } from "@/lib/storage";

/**
 * 내 기록 장부를 지금 저장값에 맞춘다. 홈을 열 때와 칼퇴·눈치를 끝낼 때 부른다.
 * 기록은 덤이라 실패해도 게임을 막지 않는다.
 */
export function requestRecordsSync(): void {
  import("./sync").then(({ syncRecords }) => syncRecords()).catch(() => {});
}

/** 타자 최고 기록을 낸 판을 적는다. 직급을 다시 보여 주는 데 정확도가 필요하다. */
export function rememberTyping(score: TypingBest): void {
  const ledger = readStored(RECORDS_KEY, parseLedger, EMPTY_LEDGER);
  const next = withTyping(ledger, { cpm: score.cpm, accuracy: score.accuracy });
  if (next !== ledger) writeStored(RECORDS_KEY, next);
}
