import assert from "node:assert/strict";
import test from "node:test";
import {
  COMPLETIONS_STORAGE_KEY,
  loadCompletedDates,
  saveCompletedDates,
  setDateCompleted,
} from "../src/completion-store.mjs";

function createMemoryStorage(initialEntries = {}) {
  const entries = new Map(Object.entries(initialEntries));
  return {
    getItem(key) {
      return entries.get(key) ?? null;
    },
    setItem(key, value) {
      entries.set(key, value);
    },
    entries,
  };
}

test("completion data uses a namespaced key and survives reload reads", () => {
  const storage = createMemoryStorage();
  setDateCompleted("2025-05-12", true, storage);

  assert.equal(storage.entries.has(COMPLETIONS_STORAGE_KEY), true);
  assert.deepEqual([...loadCompletedDates(storage)], ["2025-05-12"]);
});

test("completion status can be removed", () => {
  const storage = createMemoryStorage();
  setDateCompleted("2025-05-12", true, storage);
  setDateCompleted("2025-05-12", false, storage);

  assert.deepEqual([...loadCompletedDates(storage)], []);
});

test("saving dates sorts and validates date keys", () => {
  const storage = createMemoryStorage();
  saveCompletedDates(new Set(["2025-05-12", "2024-02-29"]), storage);

  assert.equal(
    storage.entries.get(COMPLETIONS_STORAGE_KEY),
    '["2024-02-29","2025-05-12"]',
  );
  assert.throws(
    () => saveCompletedDates(new Set(["2025-02-29"]), storage),
    RangeError,
  );
});

test("invalid stored JSON, shape, and dates fail explicitly", () => {
  const invalidJson = createMemoryStorage({
    [COMPLETIONS_STORAGE_KEY]: "{",
  });
  assert.throws(() => loadCompletedDates(invalidJson), /not valid JSON/);

  const invalidShape = createMemoryStorage({
    [COMPLETIONS_STORAGE_KEY]: '{"date":"2025-05-12"}',
  });
  assert.throws(() => loadCompletedDates(invalidShape), /must be an array/);

  const invalidDate = createMemoryStorage({
    [COMPLETIONS_STORAGE_KEY]: '["2025-02-29"]',
  });
  assert.throws(() => loadCompletedDates(invalidDate), /invalid date key/);
});

test("storage read and write errors are surfaced", () => {
  const readFailure = {
    getItem() {
      throw new Error("blocked");
    },
  };
  assert.throws(
    () => loadCompletedDates(readFailure),
    /Unable to read saved completion data/,
  );

  const writeFailure = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("blocked");
    },
  };
  assert.throws(
    () => setDateCompleted("2025-05-12", true, writeFailure),
    /Unable to save completion data/,
  );
});
