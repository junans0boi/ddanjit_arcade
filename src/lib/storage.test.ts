import assert from "node:assert/strict";
import { beforeEach, test, vi } from "vitest";
import { readStored, removeStored, subscribeStored, writeStored } from "./storage.ts";

const count = (data: unknown) => (typeof data === "number" && data >= 0 ? data : null);

function fakeStorage(broken = false) {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (broken) throw new Error("QuotaExceededError");
      store.set(key, value);
    },
    removeItem: (key: string) => void store.delete(key),
  });
  return store;
}

beforeEach(() => void fakeStorage());

test("쓴 값을 읽고, 지우면 초깃값으로 돌아간다", () => {
  assert.equal(readStored("t:a", count, 0), 0);
  assert.equal(writeStored("t:a", 7), true);
  assert.equal(readStored("t:a", count, 0), 7);
  removeStored("t:a");
  assert.equal(readStored("t:a", count, 0), 0);
});

test("깨진 JSON과 parse가 거른 값은 초깃값", () => {
  const store = fakeStorage();
  for (const raw of ["{", "", '"글"', "-1", "null"]) {
    store.set("t:b", raw);
    assert.equal(readStored("t:b", count, 3), 3, raw);
  }
});

test("저장이 막혀도 이번 방문 동안 기억하고, 남지 않았다고 알린다", () => {
  fakeStorage(true);
  assert.equal(writeStored("t:c", 5), false);
  assert.equal(readStored("t:c", count, 0), 5);
  removeStored("t:c");
  assert.equal(readStored("t:c", count, 0), 0);

  vi.stubGlobal("localStorage", undefined);
  assert.equal(writeStored("t:d", 6), false);
  assert.equal(readStored("t:d", count, 0), 6);
});

test("바뀌면 구독자에게 알린다", () => {
  let calls = 0;
  const stop = subscribeStored(() => (calls += 1));
  writeStored("t:e", 1);
  removeStored("t:e");
  stop();
  writeStored("t:e", 2);
  assert.equal(calls, 2);
});
