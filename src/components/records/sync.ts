"use client";

/**
 * 칼퇴와 눈치의 저장값을 읽어 내 기록 장부에 옮겨 적는다. 두 게임의 저장값은 고치지 않는다.
 * 칼퇴 판을 푸는 코드가 딸려 오므로 records.ts가 필요할 때 따로 불러온다.
 */
import { puzzleFor } from "@/lib/kaltoe/daily";
import { EMPTY_STORE, KALTOE_KEY, parseStore } from "@/lib/kaltoe/record";
import { gradeOf } from "@/lib/kaltoe/result";
import { EMPTY, historyOf, NUNCHI_KEY, parseState } from "@/lib/nunchi/nunchi";
import { EMPTY_LEDGER, mergeKaltoe, mergeNunchi, parseLedger, RECORDS_KEY } from "@/lib/records/records";
import { readStored, writeStored } from "@/lib/storage";
import { kstDate } from "@/lib/time";

export function syncRecords(): void {
  const ledger = readStored(RECORDS_KEY, parseLedger, EMPTY_LEDGER);
  const { days } = readStored(KALTOE_KEY, parseStore, EMPTY_STORE);
  const history = historyOf(readStored(NUNCHI_KEY, parseState, EMPTY), kstDate());
  const next = mergeNunchi(
    mergeKaltoe(ledger, days, (date, steps) => gradeOf(steps, puzzleFor(date).best)),
    history,
  );
  if (next !== ledger) writeStored(RECORDS_KEY, next);
}
