export const THEME_STORAGE_KEY = "m-km-a-day:theme:v1";

const THEMES = new Set(["system", "light", "dark"]);

function resolveStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }

  try {
    return globalThis.localStorage;
  } catch (cause) {
    throw new Error("Browser local storage is unavailable.", { cause });
  }
}

function requireStorageMethod(storage, method) {
  if (!storage || typeof storage[method] !== "function") {
    throw new Error("Browser local storage is unavailable.");
  }
}

export function loadThemePreference(storage) {
  const target = resolveStorage(storage);
  requireStorageMethod(target, "getItem");

  let value;
  try {
    value = target.getItem(THEME_STORAGE_KEY);
  } catch (cause) {
    throw new Error("Unable to read the saved theme preference.", { cause });
  }

  if (value === null) {
    return "system";
  }
  if (!THEMES.has(value)) {
    throw new Error("Saved theme preference must be System, Light, or Dark.");
  }
  return value;
}

export function saveThemePreference(theme, storage) {
  if (!THEMES.has(theme)) {
    throw new RangeError("Theme preference must be System, Light, or Dark.");
  }

  const target = resolveStorage(storage);
  requireStorageMethod(target, "setItem");

  try {
    target.setItem(THEME_STORAGE_KEY, theme);
  } catch (cause) {
    throw new Error("Unable to save the theme preference.", { cause });
  }
}
