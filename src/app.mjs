import {
  formatDateKey,
  getDaysInMonth,
  getTodayDateKey,
  parseDateKey,
} from "./date-utils.mjs";
import {
  getMonthProgress,
  getMonthProgressSeries,
  getYearProgress,
  getYearProgressSeries,
} from "./progress-utils.mjs";
import {
  loadCompletedDates,
  saveCompletedDates,
} from "./completion-store.mjs";
import {
  loadThemePreference,
  saveThemePreference,
} from "./theme-preference.mjs";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const WEEKDAYS = [
  { abbreviation: "Mon", name: "Monday" },
  { abbreviation: "Tue", name: "Tuesday" },
  { abbreviation: "Wed", name: "Wednesday" },
  { abbreviation: "Thu", name: "Thursday" },
  { abbreviation: "Fri", name: "Friday" },
  { abbreviation: "Sat", name: "Saturday" },
  { abbreviation: "Sun", name: "Sunday" },
];
const COMPLETION_MARK_PATHS = [
  "M5 4 C8 7 10 10 12 12.5 C15 15 17 18 19 20",
  "M19 4 C16 8 14 10 12 12 C9 15 7 18 5 20",
];
const appRoot = document.querySelector("#app");
const themeSelect = document.querySelector("#theme-select");
const menuToggle = document.querySelector("#menu-toggle");
const globalMenu = document.querySelector("#global-menu");
const yearControlsRoot = document.querySelector("#year-controls");
const brand = document.querySelector(".brand");

if (
  !appRoot ||
  !(themeSelect instanceof HTMLSelectElement) ||
  !(menuToggle instanceof HTMLButtonElement) ||
  !(globalMenu instanceof HTMLElement) ||
  !(yearControlsRoot instanceof HTMLElement) ||
  !(brand instanceof HTMLAnchorElement)
) {
  throw new Error("The tracker app shell is incomplete.");
}

const todayDateKey = getTodayDateKey();
const today = parseDateKey(todayDateKey);
let completedDates;
let loadError = null;
let actionError = null;
let themePreference = "system";
let themeError = null;
let themeActionError = null;
let currentView = { level: "month", year: today.year, month: today.month };
const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
const reducedMotionPreference = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
);
let viewTransitionSequence = 0;

function setMenuOpen(isOpen) {
  globalMenu.hidden = !isOpen;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(globalMenu.hidden);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !globalMenu.hidden) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (
    !globalMenu.hidden &&
    event.target instanceof Node &&
    !globalMenu.contains(event.target) &&
    !menuToggle.contains(event.target)
  ) {
    setMenuOpen(false);
  }
});

try {
  completedDates = loadCompletedDates();
} catch (error) {
  loadError = error;
}

try {
  themePreference = loadThemePreference();
} catch (error) {
  themeError = error;
}

function applyTheme() {
  const resolvedTheme =
    themePreference === "system"
      ? systemColorScheme.matches
        ? "dark"
        : "light"
      : themePreference;
  document.documentElement.dataset.theme = resolvedTheme;
  themeSelect.value = themePreference;
}

applyTheme();
systemColorScheme.addEventListener("change", () => {
  if (themePreference === "system") {
    applyTheme();
  }
});
themeSelect.addEventListener("change", () => {
  const nextTheme = themeSelect.value;
  try {
    saveThemePreference(nextTheme);
  } catch (error) {
    themeActionError = error;
    themeSelect.value = themePreference;
    render();
    return;
  }

  themePreference = nextTheme;
  themeError = null;
  themeActionError = null;
  applyTheme();
  render();
});

function localDate(year, month, day) {
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  return date;
}

function monthName(year, month, format = "long") {
  return new Intl.DateTimeFormat(undefined, { month: format }).format(
    localDate(year, month, 1),
  );
}

function updatePageTitle() {
  const title =
    currentView.level === "month"
      ? `${currentView.month} km a day`
      : "M km a day";
  brand.textContent = title;
  document.title = title;
}

function formattedDate(dateKey, options = { dateStyle: "full" }) {
  const { year, month, day } = parseDateKey(dateKey);
  return new Intl.DateTimeFormat(undefined, options).format(
    localDate(year, month, day),
  );
}

function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function createButton(label, className, onClick, ariaLabel = label) {
  const button = createElement("button", className, label);
  button.type = "button";
  button.setAttribute("aria-label", ariaLabel);
  button.addEventListener("click", onClick);
  return button;
}

function createCompletionMark({ animate = false } = {}) {
  const shouldAnimate = animate && !reducedMotionPreference.matches;
  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute(
    "class",
    `completion-x${shouldAnimate ? " is-drawing" : ""}`,
  );
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");

  for (const pathData of COMPLETION_MARK_PATHS) {
    const path = document.createElementNS(SVG_NAMESPACE, "path");
    path.setAttribute("d", pathData);
    path.setAttribute("pathLength", "1");
    svg.append(path);
  }
  return svg;
}

function appendError(container, title, error) {
  const message = createElement("section", "error-message");
  message.setAttribute("role", "alert");
  message.append(
    createElement("h2", "", title),
    createElement("p", "", error.message),
  );
  container.append(message);
}

function createViewHeader(title, actions = []) {
  const header = createElement("div", "view-header");
  const heading = createElement("h1", "view-title", title);
  heading.tabIndex = -1;
  header.append(heading);
  if (actions.length) {
    const actionGroup = createElement("div", "view-actions");
    actionGroup.append(...actions);
    header.append(actionGroup);
  }
  return header;
}

function createWeekdays(compact = false) {
  const weekdays = createElement(
    "div",
    compact ? "mini-weekdays" : "calendar-weekdays",
  );
  for (const { abbreviation, name } of WEEKDAYS) {
    const label = createElement(
      compact ? "abbr" : "span",
      "",
      compact ? abbreviation[0] : abbreviation,
    );
    label.setAttribute("aria-label", name);
    if (compact) {
      label.title = name;
    }
    weekdays.append(label);
  }
  return weekdays;
}

function renderProgressSummary(progress) {
  const summary = createElement("dl", "progress-summary");
  for (const [label, value] of [
    ["Completed", progress.completedDistance],
    ["Remaining", progress.remainingDistance],
    ["Target", progress.targetDistance],
  ]) {
    const stat = createElement("div", "progress-stat");
    stat.append(
      createElement("dt", "", label),
      createElement("dd", "", `${value} km`),
    );
    summary.append(stat);
  }
  return summary;
}

function renderProgressGraph(
  title,
  series,
  period,
  completedThroughDay = series.length,
) {
  const figure = createElement("figure", "progress-graph");
  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  const plot = { left: 76, top: 16, width: 628, height: 160 };
  const maximum = Math.max(...series.map((point) => point.targetDistance), 1);
  const rawStep = maximum / 5;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalizedStep = rawStep / magnitude;
  const stepFactor =
    normalizedStep <= 1
      ? 1
      : normalizedStep <= 2
        ? 2
        : normalizedStep <= 2.5
          ? 2.5
          : normalizedStep <= 5
            ? 5
            : 10;
  const tickStep = stepFactor * magnitude;
  const axisMaximum = Math.ceil(maximum / tickStep) * tickStep;
  const pointPath = (valueForPoint, points = series) =>
    points
      .map((point, index) => {
        const x =
          plot.left + ((point.day - 1) / (series.length - 1)) * plot.width;
        const y =
          plot.top + plot.height * (1 - valueForPoint(point) / axisMaximum);
        return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");

  svg.setAttribute("viewBox", "0 0 720 216");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    `${title}; distance scale from 0 to ${axisMaximum} km`,
  );
  const baseline = document.createElementNS(SVG_NAMESPACE, "path");
  baseline.setAttribute(
    "d",
    `M${plot.left} ${plot.top + plot.height}H${plot.left + plot.width}`,
  );
  baseline.setAttribute("class", "graph-baseline");

  const yAxis = document.createElementNS(SVG_NAMESPACE, "path");
  yAxis.setAttribute(
    "d",
    `M${plot.left} ${plot.top}V${plot.top + plot.height}`,
  );
  yAxis.setAttribute("class", "graph-y-axis");

  const gridLines = document.createElementNS(SVG_NAMESPACE, "g");
  gridLines.setAttribute("class", "graph-grid-lines");
  const tickLabels = document.createElementNS(SVG_NAMESPACE, "g");
  tickLabels.setAttribute("class", "graph-y-tick-labels");
  for (let value = 0; value <= axisMaximum; value += tickStep) {
    const y = plot.top + plot.height * (1 - value / axisMaximum);
    const gridLine = document.createElementNS(SVG_NAMESPACE, "path");
    gridLine.setAttribute(
      "d",
      `M${plot.left} ${y.toFixed(2)}H${plot.left + plot.width}`,
    );
    gridLine.setAttribute("class", "graph-grid-line");
    gridLines.append(gridLine);

    const label = document.createElementNS(SVG_NAMESPACE, "text");
    label.setAttribute("x", String(plot.left - 8));
    label.setAttribute("y", (y + 4).toFixed(2));
    label.setAttribute("class", "graph-y-tick-label");
    label.setAttribute("text-anchor", "end");
    label.textContent = `${new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 1,
    }).format(value)} km`;
    tickLabels.append(label);
  }

  const target = document.createElementNS(SVG_NAMESPACE, "path");
  target.setAttribute("d", pointPath((point) => point.targetDistance));
  target.setAttribute("class", "graph-target");

  const completed = document.createElementNS(SVG_NAMESPACE, "path");
  const completedSeries = series.filter(
    (point) => point.day <= completedThroughDay,
  );
  if (completedSeries.length === 1 && completedThroughDay === 1) {
    completedSeries.push({ ...completedSeries[0], day: 2 });
  }
  completed.setAttribute(
    "d",
    pointPath((point) => point.completedDistance, completedSeries),
  );
  completed.setAttribute("class", "graph-completed");
  svg.append(gridLines, baseline, yAxis, target, completed, tickLabels);
  figure.append(createElement("figcaption", "", title), svg);
  figure.dataset.period = period;
  return figure;
}

function createCalendarGrid(
  year,
  month,
  { compact = false, onToggleDate, animateDateKey = null } = {},
) {
  const grid = createElement(
    "div",
    compact ? "mini-calendar-grid" : "month-calendar-grid",
  );
  const firstWeekday = localDate(year, month, 1).getDay();
  const leadingDays = (firstWeekday + 6) % 7;
  const dayCount = getDaysInMonth(year, month);

  for (let index = 0; index < leadingDays; index += 1) {
    grid.append(createElement("span", "calendar-day is-empty"));
  }

  for (let day = 1; day <= dayCount; day += 1) {
    const dateKey = formatDateKey(year, month, day);
    const isComplete = completedDates.has(dateKey);
    const isFuture = dateKey > todayDateKey;
    const isToday = !compact && dateKey === todayDateKey;
    const label = formattedDate(dateKey);
    const cell = onToggleDate
      ? createButton(
          String(day),
          "date-cell",
          () => onToggleDate(dateKey),
          `${label}${isToday ? ", today" : ""}, ${isComplete ? "completed. Tap to mark incomplete." : "not completed. Tap to mark complete."}`,
        )
      : createElement("time", "mini-day", String(day));

    if (!onToggleDate) {
      cell.dateTime = dateKey;
      cell.title = `${label}${isComplete ? ", completed" : ""}`;
    } else {
      cell.id = `date-${dateKey}`;
      cell.disabled = isFuture;
      cell.setAttribute("aria-pressed", String(isComplete));
    }
    if (isToday) {
      cell.classList.add("is-today");
      cell.setAttribute("aria-current", "date");
    }
    if (isComplete) {
      cell.classList.add("is-complete");
      cell.append(
        createCompletionMark({ animate: dateKey === animateDateKey }),
      );
    }
    if (isFuture) {
      cell.classList.add("is-future");
    }
    grid.append(cell);
  }

  return grid;
}

function toggleDateCompletion(dateKey) {
  const next = new Set(completedDates);
  if (next.has(dateKey)) {
    next.delete(dateKey);
  } else {
    next.add(dateKey);
  }

  try {
    saveCompletedDates(next);
  } catch (error) {
    actionError = error;
    render({ focusSelector: `#date-${dateKey}` });
    return;
  }

  completedDates = next;
  actionError = null;
  render({
    focusSelector: `#date-${dateKey}`,
    animateDateKey: next.has(dateKey) ? dateKey : null,
  });
}

function transitionToView(nextView, { closeMenu = false } = {}) {
  const updateView = () => {
    currentView = nextView;
    if (closeMenu) {
      setMenuOpen(false);
    }
    render({ focusHeading: true });
  };

  if (
    reducedMotionPreference.matches ||
    typeof document.startViewTransition !== "function" ||
    currentView.level === nextView.level
  ) {
    updateView();
    return;
  }

  const direction = nextView.level === "month" ? "in" : "out";
  const transitionId = ++viewTransitionSequence;
  document.documentElement.dataset.viewTransitionDirection = direction;
  const transition = document.startViewTransition(updateView);
  const clearDirection = () => {
    if (transitionId === viewTransitionSequence) {
      delete document.documentElement.dataset.viewTransitionDirection;
    }
  };
  transition.finished.then(clearDirection, clearDirection);
}

function createYearNavigationControls(year) {
  const previousYear = createButton(
    "Previous year",
    "control-button",
    () => {
      if (year > 1) {
        transitionToView(
          { level: "year", year: year - 1 },
          { closeMenu: true },
        );
      }
    },
  );
  const nextYear = createButton(
    "Next year",
    "control-button",
    () => {
      if (year < 9999) {
        transitionToView(
          { level: "year", year: year + 1 },
          { closeMenu: true },
        );
      }
    },
  );
  return [previousYear, nextYear];
}

function renderYearView() {
  const { year } = currentView;
  const yearProgressSeries = getYearProgressSeries(completedDates, year);
  const currentYearDay =
    year === today.year
      ? today.day +
        Array.from({ length: today.month - 1 }, (_, index) =>
          getDaysInMonth(year, index + 1),
        ).reduce((sum, days) => sum + days, 0)
      : yearProgressSeries.length;
  const content = createElement("section", "year-view");
  content.append(
    createViewHeader(String(year)),
    createElement(
      "p",
      "view-description",
      "Choose a month to zoom in. Completed days are marked with a red X.",
    ),
    renderProgressSummary(getYearProgress(completedDates, year)),
    renderProgressGraph(
      `${year} cumulative distance`,
      yearProgressSeries,
      "year",
      currentYearDay,
    ),
  );

  const monthGrid = createElement("div", "year-grid");
  for (let month = 1; month <= 12; month += 1) {
    const isCurrentMonth = year === today.year && month === today.month;
    const card = createButton(
      monthName(year, month),
      "month-card",
      () => {
        transitionToView({ level: "month", year, month });
      },
      `Open ${monthName(year, month)} ${year}${isCurrentMonth ? ", current month" : ""}`,
    );
    if (isCurrentMonth) {
      card.classList.add("is-current-month");
    }
    card.append(
      createWeekdays(true),
      createCalendarGrid(year, month, { compact: true }),
    );
    monthGrid.append(card);
  }
  content.append(monthGrid);
  return content;
}

function renderMonthView({ animateDateKey = null } = {}) {
  const { year, month } = currentView;
  const monthProgressSeries = getMonthProgressSeries(completedDates, year, month);
  const completedThroughDay =
    year === today.year && month === today.month
      ? today.day
      : monthProgressSeries.length;
  const content = createElement("section", "month-view");
  const backButton = createButton(
    `${year} Overview`,
    "control-button",
    () => {
      transitionToView({ level: "year", year });
    },
  );
  content.append(
    createViewHeader(`${monthName(year, month)} ${year}`, [backButton]),
    createElement(
      "p",
      "view-description",
      "Tap a date to toggle it complete. Future dates cannot be checked off.",
    ),
    renderProgressSummary(getMonthProgress(completedDates, year, month)),
    renderProgressGraph(
      `${monthName(year, month)} ${year} cumulative distance`,
      monthProgressSeries,
      "month",
      completedThroughDay,
    ),
    createWeekdays(),
    createCalendarGrid(year, month, {
      onToggleDate: toggleDateCompletion,
      animateDateKey,
    }),
  );
  return content;
}

function render({
  focusHeading = false,
  focusSelector = null,
  animateDateKey = null,
} = {}) {
  appRoot.replaceChildren();
  updatePageTitle();

  yearControlsRoot.replaceChildren();
  yearControlsRoot.hidden = true;

  if (loadError) {
    appendError(
      appRoot,
      "Saved progress could not be loaded. No completion changes are available.",
      loadError,
    );
    return;
  }
  if (actionError) {
    appendError(appRoot, "The completion change could not be saved.", actionError);
  }
  if (themeError) {
    appendError(appRoot, "The saved theme preference could not be loaded.", themeError);
  }
  if (themeActionError) {
    appendError(appRoot, "The theme preference could not be saved.", themeActionError);
  }

  yearControlsRoot.replaceChildren(
    ...createYearNavigationControls(currentView.year),
  );
  yearControlsRoot.hidden = false;

  if (currentView.level === "year") {
    appRoot.append(renderYearView());
  } else {
    appRoot.append(renderMonthView({ animateDateKey }));
  }

  if (focusSelector) {
    appRoot.querySelector(focusSelector)?.focus();
  } else if (focusHeading) {
    appRoot.querySelector(".view-title")?.focus();
  }
}

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(new URL("../service-worker.js", import.meta.url), {
      scope: new URL("../", import.meta.url).pathname,
    })
    .catch((error) => {
      appendError(appRoot, "Offline support could not be enabled.", error);
    });
} else {
  appendError(
    appRoot,
    "Offline support is unavailable in this browser.",
    new Error("This browser does not support service workers."),
  );
}
