import assert from "node:assert/strict";
import { afterEach, test, vi } from "vitest";
import { disguiseEnabled, setDisguiseEnabled, subscribeDisguise } from "./disguise.ts";

afterEach(() => vi.unstubAllGlobals());

test("기본은 꺼짐이고, 켜고 끄면 구독자에게 알린다", () => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
  let calls = 0;
  const unsubscribe = subscribeDisguise(() => calls++);

  assert.equal(disguiseEnabled(), false);
  setDisguiseEnabled(true);
  assert.equal(disguiseEnabled(), true);
  setDisguiseEnabled(false);
  assert.equal(disguiseEnabled(), false);
  assert.equal(store.size, 0);
  unsubscribe();
  setDisguiseEnabled(false);
  assert.equal(calls, 2);
});

test("저장소를 못 써도 선택이 유지된다", () => {
  vi.stubGlobal("localStorage", undefined);
  setDisguiseEnabled(true);
  assert.equal(disguiseEnabled(), true);
  setDisguiseEnabled(false);
  assert.equal(disguiseEnabled(), false);
});
