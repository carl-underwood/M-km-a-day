import {
  formatDateKey,
  getAnnualTarget,
  getDailyTarget,
  getDaysInMonth,
  getMonthlyTarget,
} from "./date-utils.mjs";

function requireCompletionSet(completedDates) {
  if (!(completedDates instanceof Set)) {
    throw new TypeError("Completed dates must be provided as a Set.");
  }
}

export function getMonthProgressSeries(completedDates, year, month) {
  requireCompletionSet(completedDates);
  const dayCount = getDaysInMonth(year, month);
  const series = [];
  let completedDistance = 0;

  for (let day = 1; day <= dayCount; day += 1) {
    if (completedDates.has(formatDateKey(year, month, day))) {
      completedDistance += month;
    }
    series.push({
      day,
      completedDistance,
      targetDistance: day * month,
    });
  }
  return series;
}

export function getYearProgressSeries(completedDates, year) {
  requireCompletionSet(completedDates);
  const series = [];
  const annualTarget = getAnnualTarget(year);
  let dayOfYear = 0;
  let completedDistance = 0;

  for (let month = 1; month <= 12; month += 1) {
    const dayCount = getDaysInMonth(year, month);
    for (let day = 1; day <= dayCount; day += 1) {
      dayOfYear += 1;
      if (completedDates.has(formatDateKey(year, month, day))) {
        completedDistance += month;
      }
      series.push({
        day: dayOfYear,
        completedDistance,
        targetDistance: annualTarget,
      });
    }
  }
  return series;
}

function summarizeSeries(series) {
  const lastPoint = series.at(-1);
  return {
    completedDistance: lastPoint.completedDistance,
    targetDistance: lastPoint.targetDistance,
    remainingDistance: lastPoint.targetDistance - lastPoint.completedDistance,
  };
}

export function getMonthProgress(completedDates, year, month) {
  return summarizeSeries(getMonthProgressSeries(completedDates, year, month));
}

export function getYearProgress(completedDates, year) {
  return summarizeSeries(getYearProgressSeries(completedDates, year));
}

export function getDayProgress(completedDates, dateKey) {
  requireCompletionSet(completedDates);
  const targetDistance = getDailyTarget(dateKey);
  const isComplete = completedDates.has(dateKey);
  return {
    completedDistance: isComplete ? targetDistance : 0,
    targetDistance,
    remainingDistance: isComplete ? 0 : targetDistance,
  };
}
