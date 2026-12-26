import { expect, test } from "@playwright/test";

test("starts in the current month and opens a month from anywhere on its year tile", async ({
  page,
}) => {
  await page.goto("/");
  const current = await page.evaluate(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      monthName: new Intl.DateTimeFormat(undefined, { month: "long" }).format(now),
    };
  });

  await expect(page.locator(".month-view")).toBeVisible();
  await expect(page.locator(".view-title")).toHaveText(
    `${current.monthName} ${current.year}`,
  );
  await expect(page.locator(".brand")).toHaveText(`${current.month} km a day`);
  await expect(page).toHaveTitle(`${current.month} km a day`);

  await page.getByRole("button", { name: `${current.year} Overview` }).click();
  await expect(page.locator(".brand")).toHaveText("M km a day");
  await expect(page).toHaveTitle("M km a day");

  const monthTile = page.getByRole("button", {
    name: new RegExp(`Open ${current.monthName} ${current.year}`),
  });
  await monthTile.locator(".mini-day").first().click();
  await expect(page.locator(".month-view")).toBeVisible();
  await expect(page.locator(".brand")).toHaveText(`${current.month} km a day`);
});

test("highlights only today's date and the current month in the current year", async ({
  page,
}) => {
  await page.goto("/");
  const current = await page.evaluate(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      monthName: new Intl.DateTimeFormat(undefined, { month: "long" }).format(now),
    };
  });

  const todayCell = page.locator('.date-cell[aria-current="date"]');
  await expect(todayCell).toHaveCount(1);
  await expect(todayCell).toHaveAccessibleName(/today/i);
  await expect(todayCell).toHaveCSS("outline-style", "solid");

  await page.getByRole("button", { name: `${current.year} Overview` }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const currentMonthTile = page.getByRole("button", {
    name: new RegExp(`Open ${current.monthName} ${current.year}, current month`),
  });
  await expect(currentMonthTile).toHaveCSS("outline-style", "solid");
  await expect(page.locator(".month-card.is-current-month")).toHaveCount(1);

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Next year" }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  await expect(page.locator(".month-card.is-current-month")).toHaveCount(0);
  await page.getByRole("button", {
    name: new RegExp(`Open ${current.monthName} ${current.year + 1}`),
  }).click();
  await expect(page.locator('.date-cell[aria-current="date"]')).toHaveCount(0);
});

test("year month labels align at the top when calendar week counts differ", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();

  const rowWithDifferentWeekCounts = await page
    .locator(".month-card")
    .evaluateAll((cards) => {
      const rows = new Map();
      for (const card of cards) {
        const cardTop = Math.round(card.getBoundingClientRect().top);
        const calendar = card.querySelector(".mini-calendar-grid");
        const titleRange = document.createRange();
        titleRange.selectNode(card.firstChild);
        const row = rows.get(cardTop) ?? [];
        row.push({
          calendarHeight: Math.round(calendar.getBoundingClientRect().height),
          titleTop: Math.round(titleRange.getBoundingClientRect().top),
        });
        rows.set(cardTop, row);
      }

      return (
        [...rows.values()].find(
          (row) => new Set(row.map((month) => month.calendarHeight)).size > 1,
        ) ?? null
      );
    });

  expect(rowWithDifferentWeekCounts).not.toBeNull();
  expect(
    new Set(rowWithDifferentWeekCounts.map((month) => month.titleTop)).size,
  ).toBe(1);
});

test("compact weekday abbreviations expose full names accessibly", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();

  const weekdays = await page
    .locator(".month-card")
    .first()
    .locator("abbr")
    .evaluateAll((labels) =>
      labels.map((label) => ({
        ariaLabel: label.getAttribute("aria-label"),
        title: label.getAttribute("title"),
      })),
    );

  expect(weekdays).toEqual(
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
      (name) => ({ ariaLabel: name, title: name }),
    ),
  );
});

test("year navigation from month view opens the adjacent year overview", async ({
  page,
}) => {
  await page.goto("/");
  const currentYear = Number(
    (await page.locator(".view-title").textContent()).split(" ").at(-1),
  );

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await expect(page.locator(".year-view .view-title")).toHaveText(
    String(currentYear - 1),
  );

  await page.getByRole("button", { name: `Open January ${currentYear - 1}` }).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Next year" }).click();
  await expect(page.locator(".year-view .view-title")).toHaveText(
    String(currentYear),
  );
});

test("month date cells toggle completion and persist changes", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();

  const year = (await page.locator(".view-title").textContent()).trim();
  await expect(page.locator(".month-card")).toHaveCount(12);
  await page.getByRole("button", { name: `Open January ${year}` }).click();
  await expect(page.locator(".date-cell")).toHaveCount(31);

  const firstDate = page.locator(".date-cell").first();
  await expect(firstDate).toHaveAttribute("aria-pressed", "false");
  await firstDate.click();
  await expect(firstDate).toHaveAttribute("aria-pressed", "true");
  await expect(firstDate).toHaveClass(/is-complete/);
  await expect(firstDate.locator(".completion-x")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  await page.getByRole("button", { name: `Open January ${year}` }).click();
  const savedDate = page.locator(".date-cell").first();
  await expect(savedDate).toHaveAttribute("aria-pressed", "true");
  await savedDate.click();
  await expect(savedDate).toHaveAttribute("aria-pressed", "false");
  await expect(savedDate).not.toHaveClass(/is-complete/);
});

test("future date cells cannot be completed", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const year = Number((await page.locator(".view-title").textContent()).trim());

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Next year" }).click();
  await page.getByRole("button", { name: `Open January ${year + 1}` }).click();
  await expect(page.locator(".date-cell").first()).toBeDisabled();
});

test("theme follows the system and restores saved overrides", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByLabel("Theme").selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByLabel("Theme").selectOption("system");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("theme and year controls are available inside the accessible menu", async ({
  page,
}) => {
  await page.goto("/");
  const menuButton = page.locator("#menu-toggle");
  const menu = page.getByRole("navigation", { name: "App settings" });
  await expect(menu).toBeHidden();

  await menuButton.click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByLabel("Theme")).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous year" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  await menuButton.click();
  await expect(page.getByRole("button", { name: "Previous year" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  await expect(menuButton).toBeFocused();
});

test("monthly and annual graphs display kilometer Y-axis ticks", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const yearTicks = page.locator(
    '.progress-graph[data-period="year"] .graph-y-tick-label',
  );
  await expect(yearTicks.first()).toHaveText("0 km");
  await expect(yearTicks.last()).toContainText("km");
  expect(await yearTicks.count()).toBeGreaterThan(2);

  const year = (await page.locator(".view-title").textContent()).trim();
  await page.getByRole("button", { name: `Open January ${year}` }).click();
  const monthTicks = page.locator(
    '.progress-graph[data-period="month"] .graph-y-tick-label',
  );
  await expect(monthTicks.first()).toHaveText("0 km");
  await expect(monthTicks.last()).toContainText("km");
  expect(await monthTicks.count()).toBeGreaterThan(2);
});

test("view transitions zoom in to months, out to years, and respect motion support", async ({
  page,
}) => {
  await page.goto("/");
  expect(
    await page.evaluate(() => typeof document.startViewTransition === "function"),
  ).toBe(true);
  await page.evaluate(() => {
    window.viewTransitionCalls = 0;
    const startViewTransition = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      window.viewTransitionCalls += 1;
      return startViewTransition(update);
    };
  });

  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const year = (await page.locator(".view-title").textContent()).trim();
  await expect
    .poll(() =>
      page.evaluate(() => {
        return getComputedStyle(
          document.documentElement,
          "::view-transition-new(root)",
        ).animationName;
      }),
    )
    .toBe("full-screen-zoom-in-reverse");
  await expect
    .poll(() =>
      page.evaluate(() => {
        return getComputedStyle(
          document.documentElement,
          "::view-transition-old(root)",
        ).animationName;
      }),
    )
    .toBe("full-screen-zoom-out-reverse");
  expect(await page.evaluate(() => window.viewTransitionCalls)).toBe(1);

  await page.getByRole("button", { name: `Open January ${year}` }).click();
  await expect(page.locator(".month-view")).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        return getComputedStyle(
          document.documentElement,
          "::view-transition-new(root)",
        ).animationName;
      }),
    )
    .toBe("full-screen-zoom-in");
  expect(await page.evaluate(() => window.viewTransitionCalls)).toBe(2);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: `${year} Overview` }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  expect(await page.evaluate(() => window.viewTransitionCalls)).toBe(2);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    document.startViewTransition = undefined;
  });
  await page.getByRole("button", { name: `Open January ${year}` }).click();
  await expect(page.locator(".month-view")).toBeVisible();
  expect(await page.evaluate(() => window.viewTransitionCalls)).toBe(2);
});

test("current-period progress lines end at today and stay visible on day one", async ({
  page,
}) => {
  await page.clock.install({ time: new Date(2026, 0, 15, 12) });
  await page.goto("/");

  const monthLine = page.locator(
    '.progress-graph[data-period="month"] .graph-completed',
  );
  const monthPath = await monthLine.getAttribute("d");
  const monthLastX = Number(monthPath.match(/L([\d.]+) [\d.]+$/)[1]);
  expect(monthLastX).toBeCloseTo(76 + (14 / 30) * 628, 2);

  await page.getByRole("button", { name: "2026 Overview" }).click();
  const yearLine = page.locator(
    '.progress-graph[data-period="year"] .graph-completed',
  );
  const yearPath = await yearLine.getAttribute("d");
  const yearLastX = Number(yearPath.match(/L([\d.]+) [\d.]+$/)[1]);
  expect(yearLastX).toBeCloseTo(76 + (14 / 364) * 628, 2);

  await page.clock.setFixedTime(new Date(2026, 0, 1, 12));
  await page.reload();
  await expect(monthLine).toHaveAttribute(
    "d",
    /^M[\d.]+ [\d.]+\s+L[\d.]+ [\d.]+$/,
  );

  await page.getByRole("button", { name: "2026 Overview" }).click();
  await expect(yearLine).toHaveAttribute(
    "d",
    /^M[\d.]+ [\d.]+\s+L[\d.]+ [\d.]+$/,
  );
});

test("new completion marks draw once while saved and reduced-motion marks are static", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const currentYear = Number((await page.locator(".view-title").textContent()).trim());
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await page.getByRole("button", { name: `Open January ${currentYear - 1}` }).click();
  const firstDate = page.locator(".date-cell").first();
  await firstDate.click();
  const newMark = firstDate.locator(".completion-x");
  await expect(newMark).toHaveClass(/is-drawing/);
  await expect(newMark.locator("path").first()).toHaveCSS(
    "stroke-width",
    "2.4px",
  );
  await expect(newMark.locator("path").first()).toHaveCSS(
    "animation-name",
    "draw-completion-stroke",
  );
  const firstStroke = newMark.locator("path").first();
  await expect(firstStroke).toHaveCSS("stroke-dasharray", "1px");
  const dashOffsets = await firstStroke.evaluate((path) => {
    const animation = path
      .getAnimations()
      .find((item) => item.animationName === "draw-completion-stroke");
    return (
      animation?.effect
        .getKeyframes()
        .map((keyframe) => Number.parseFloat(keyframe.strokeDashoffset)) ?? []
    );
  });
  expect(dashOffsets).toEqual([1, 1, 0]);

  await page.getByRole("button", { name: `${currentYear - 1} Overview` }).click();
  const savedMiniMark = page
    .locator('.month-card[aria-label^="Open January"] .mini-day.is-complete .completion-x')
    .first();
  await expect(savedMiniMark).toBeVisible();
  await expect(savedMiniMark).not.toHaveClass(/is-drawing/);

  await page.reload();
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await page.getByRole("button", { name: `Open January ${currentYear - 1}` }).click();
  await expect(page.locator(".date-cell").first()).toHaveClass(/is-complete/);
  await expect(
    page.locator(".date-cell .completion-x").first(),
  ).not.toHaveClass(
    /is-drawing/,
  );
});

test("new completion mark is static when reduced motion is enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const currentYear = Number((await page.locator(".view-title").textContent()).trim());
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await page.getByRole("button", { name: `Open January ${currentYear - 1}` }).click();
  const firstDate = page.locator(".date-cell").first();
  await firstDate.click();
  const mark = firstDate.locator(".completion-x");
  await expect(mark).not.toHaveClass(/is-drawing/);
  await expect(mark.locator("path").first()).toHaveCSS("animation-name", "none");
});

test("the app shell and a saved check-in work offline after first load", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  const manifest = await page.evaluate(async () => {
    const url = document.querySelector('link[rel="manifest"]').href;
    return fetch(url).then((response) => response.json());
  });
  expect(manifest.name).toBe("M km a day");
  expect(manifest.display).toBe("standalone");
  expect(manifest.scope).toBe("./");
  expect(manifest.start_url).toBe("./");
  expect(manifest.icons.some((icon) => icon.src === "./icon.svg")).toBe(true);
  const appleTouchIcon = page.locator('link[rel="apple-touch-icon"]');
  await expect(appleTouchIcon).toHaveAttribute(
    "href",
    "./apple-touch-icon.png",
  );
  await expect(appleTouchIcon).toHaveAttribute("sizes", "180x180");
  const appleTouchIconSize = await page.evaluate(async () => {
    const icon = new Image();
    icon.src = document.querySelector('link[rel="apple-touch-icon"]').href;
    await icon.decode();
    return `${icon.width}x${icon.height}`;
  });
  expect(appleTouchIconSize).toBe("180x180");
  const rasterIconSizes = await page.evaluate(async (icons) => {
    const manifestUrl = document.querySelector('link[rel="manifest"]').href;
    const sizes = await Promise.all(
      icons
        .filter((icon) => icon.type === "image/png")
        .map(async (icon) => {
          const image = new Image();
          image.src = new URL(icon.src, manifestUrl).href;
          await image.decode();
          return `${image.width}x${image.height}`;
        }),
    );
    return sizes.sort();
  }, manifest.icons);
  expect(rasterIconSizes).toEqual(["192x192", "512x512"]);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "./manifest.webmanifest",
  );
  await page.reload();

  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await expect(page.locator(".year-view")).toBeVisible();
  const currentYear = Number((await page.locator(".view-title").textContent()).trim());
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await page.getByRole("button", { name: `Open January ${currentYear - 1}` }).click();
  await page.locator(".date-cell").first().click();
  await page.getByRole("button", { name: `${currentYear - 1} Overview` }).click();

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".month-view")).toBeVisible();
  await page.getByRole("button", { name: /\d{4} Overview/ }).click();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await page.getByRole("button", { name: `Open January ${currentYear - 1}` }).click();
  await expect(page.locator(".date-cell").first()).toHaveClass(/is-complete/);
  const cachedAppleTouchIcon = await page.evaluate(async () => {
    const icon = await fetch("./apple-touch-icon.png");
    return icon.ok;
  });
  expect(cachedAppleTouchIcon).toBe(true);
});
