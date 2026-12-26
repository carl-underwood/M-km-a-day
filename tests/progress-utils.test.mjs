import assert from "node:assert/strict";
import test from "node:test";
import {
  getDayProgress,
  getMonthProgress,
  getMonthProgressSeries,
  getYearProgress,
  getYearProgressSeries,
} from "../src/progress-utils.mjs";

test("monthly progress includes only the selected calendar month", () => {
  const completedDates = new Set([
    "2024-05-01",
    "2025-05-01",
    "2025-05-31",
    "2025-06-01",
  ]);
  assert.deepEqual(getMonthProgress(completedDates, 2025, 5), {
    completedDistance: 10,
    targetDistance: 155,
    remainingDistance: 145,
  });

  const series = getMonthProgressSeries(completedDates, 2025, 5);
  assert.equal(series.length, 31);
  assert.deepEqual(series[0], {
    day: 1,
    completedDistance: 5,
    targetDistance: 5,
  });
  assert.deepEqual(series.at(-1), {
    day: 31,
    completedDistance: 10,
    targetDistance: 155,
  });
});

test("annual progress includes the correct year and leap-day target", () => {
  const completedDates = new Set([
    "2023-12-31",
    "2024-02-29",
    "2024-12-31",
    "2025-01-01",
  ]);
  assert.deepEqual(getYearProgress(completedDates, 2024), {
    completedDistance: 14,
    targetDistance: 2384,
    remainingDistance: 2370,
  });

  const series = getYearProgressSeries(completedDates, 2024);
  assert.equal(series.length, 366);
  assert.deepEqual(series[59], {
    day: 60,
    completedDistance: 2,
    targetDistance: 2384,
  });
  assert.deepEqual(series.at(-1), {
    day: 366,
    completedDistance: 14,
    targetDistance: 2384,
  });
});

test("daily progress is either the month's target or fully remaining", () => {
  const completedDates = new Set(["2025-12-26"]);
  assert.deepEqual(getDayProgress(completedDates, "2025-12-26"), {
    completedDistance: 12,
    targetDistance: 12,
    remainingDistance: 0,
  });
  assert.deepEqual(getDayProgress(completedDates, "2025-12-25"), {
    completedDistance: 0,
    targetDistance: 12,
    remainingDistance: 12,
  });
});
