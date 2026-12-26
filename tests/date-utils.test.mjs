import assert from "node:assert/strict";
import test from "node:test";
import {
  formatDateKey,
  getAnnualTarget,
  getDailyTarget,
  getDaysInMonth,
  getMonthlyTarget,
  parseDateKey,
} from "../src/date-utils.mjs";

test("calendar month lengths include leap-year February", () => {
  assert.equal(getDaysInMonth(2024, 2), 29);
  assert.equal(getDaysInMonth(2025, 2), 28);
  assert.equal(getDaysInMonth(2025, 4), 30);
  assert.equal(getDaysInMonth(2025, 12), 31);
});

test("daily and monthly targets use the calendar month number", () => {
  assert.equal(getDailyTarget("2025-05-12"), 5);
  assert.equal(getMonthlyTarget(2025, 5), 155);
  assert.equal(getMonthlyTarget(2025, 2), 56);
});

test("annual target includes the leap day's month distance", () => {
  assert.equal(getAnnualTarget(2025), 2382);
  assert.equal(getAnnualTarget(2024), 2384);
});

test("date keys parse and format valid leap dates", () => {
  assert.deepEqual(parseDateKey("2024-02-29"), {
    year: 2024,
    month: 2,
    day: 29,
  });
  assert.equal(formatDateKey(2024, 2, 29), "2024-02-29");
});

test("date keys reject impossible dates and malformed values", () => {
  assert.throws(() => parseDateKey("2025-02-29"), RangeError);
  assert.throws(() => parseDateKey("2025-13-01"), RangeError);
  assert.throws(() => parseDateKey("not-a-date"), RangeError);
  assert.throws(() => formatDateKey(2024, 4, 31), RangeError);
});
