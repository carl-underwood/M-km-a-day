import { parseDateKey } from "./date-utils.mjs";

export const COMPLETIONS_STORAGE_KEY = "m-km-a-day:completed-dates:v1";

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

export function loadCompletedDates(storage) {
  const target = resolveStorage(storage);
  requireStorageMethod(target, "getItem");

  let serialized;
  try {
    serialized = target.getItem(COMPLETIONS_STORAGE_KEY);
  } catch (cause) {
    throw new Error("Unable to read saved completion data.", { cause });
  }

  if (serialized === null) {
    return new Set();
  }

  let values;
  try {
    values = JSON.parse(serialized);
  } catch (cause) {
    throw new Error("Saved completion data is not valid JSON.", { cause });
  }

  if (!Array.isArray(values)) {
    throw new Error("Saved completion data must be an array of date keys.");
  }

  for (const value of values) {
    try {
      parseDateKey(value);
    } catch (cause) {
      throw new Error("Saved completion data contains an invalid date key.", {
        cause,
      });
    }
  }

  return new Set(values);
}

export function saveCompletedDates(completedDates, storage) {
  if (!(completedDates instanceof Set)) {
    throw new TypeError("Completed dates must be provided as a Set.");
  }

  const values = [...completedDates];
  for (const value of values) {
    parseDateKey(value);
  }

  const target = resolveStorage(storage);
  requireStorageMethod(target, "setItem");

  try {
    target.setItem(COMPLETIONS_STORAGE_KEY, JSON.stringify(values.sort()));
  } catch (cause) {
    throw new Error("Unable to save completion data.", { cause });
  }
}

export function setDateCompleted(dateKey, completed, storage) {
  parseDateKey(dateKey);
  if (typeof completed !== "boolean") {
    throw new TypeError("Completion status must be a boolean.");
  }

  const dates = loadCompletedDates(storage);
  if (completed) {
    dates.add(dateKey);
  } else {
    dates.delete(dateKey);
  }
  saveCompletedDates(dates, storage);
  return dates;
}
