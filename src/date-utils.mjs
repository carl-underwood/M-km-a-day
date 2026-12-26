const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function assertYearMonth(year, month) {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new RangeError("Year must be an integer from 1 to 9999.");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("Month must be an integer from 1 to 12.");
  }
}

export function getDaysInMonth(year, month) {
  assertYearMonth(year, month);
  const date = new Date(0);
  date.setUTCFullYear(year, month, 0);
  return date.getUTCDate();
}

export function parseDateKey(dateKey) {
  if (typeof dateKey !== "string") {
    throw new TypeError("Date key must be a string in YYYY-MM-DD format.");
  }

  const match = DATE_KEY_PATTERN.exec(dateKey);
  if (!match) {
    throw new RangeError("Date key must use YYYY-MM-DD format.");
  }

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  assertYearMonth(year, month);

  if (!Number.isInteger(day) || day < 1 || day > getDaysInMonth(year, month)) {
    throw new RangeError("Date key must contain a valid calendar day.");
  }

  return { year, month, day };
}

export function formatDateKey(year, month, day) {
  assertYearMonth(year, month);
  if (!Number.isInteger(day) || day < 1 || day > getDaysInMonth(year, month)) {
    throw new RangeError("Day must be valid for the specified calendar month.");
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getTodayDateKey(date = new Date()) {
  return formatDateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function getDailyTarget(dateKey) {
  return parseDateKey(dateKey).month;
}

export function getMonthlyTarget(year, month) {
  return getDaysInMonth(year, month) * month;
}

export function getAnnualTarget(year) {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new RangeError("Year must be an integer from 1 to 9999.");
  }

  let total = 0;
  for (let month = 1; month <= 12; month += 1) {
    total += getMonthlyTarget(year, month);
  }
  return total;
}
