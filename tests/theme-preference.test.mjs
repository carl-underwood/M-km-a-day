import assert from "node:assert/strict";
import test from "node:test";
import {
  loadThemePreference,
  saveThemePreference,
  THEME_STORAGE_KEY,
} from "../src/theme-preference.mjs";

function createMemoryStorage() {
  const entries = new Map();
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

test("theme defaults to System when no preference is saved", () => {
  assert.equal(loadThemePreference(createMemoryStorage()), "system");
});

test("theme preference is stored under a namespaced key and restored", () => {
  const storage = createMemoryStorage();
  saveThemePreference("dark", storage);

  assert.equal(storage.entries.get(THEME_STORAGE_KEY), "dark");
  assert.equal(loadThemePreference(storage), "dark");
});

test("System can be saved to restore device preference following", () => {
  const storage = createMemoryStorage();
  saveThemePreference("light", storage);
  saveThemePreference("system", storage);

  assert.equal(loadThemePreference(storage), "system");
});

test("invalid saved and requested themes fail explicitly", () => {
  const storage = createMemoryStorage();
  storage.setItem(THEME_STORAGE_KEY, "sepia");
  assert.throws(() => loadThemePreference(storage), /must be System, Light, or Dark/);
  assert.throws(() => saveThemePreference("sepia", storage), RangeError);
});

test("theme storage failures are surfaced", () => {
  const readFailure = {
    getItem() {
      throw new Error("blocked");
    },
  };
  assert.throws(
    () => loadThemePreference(readFailure),
    /Unable to read the saved theme preference/,
  );

  const writeFailure = {
    setItem() {
      throw new Error("blocked");
    },
  };
  assert.throws(
    () => saveThemePreference("dark", writeFailure),
    /Unable to save the theme preference/,
  );
});
