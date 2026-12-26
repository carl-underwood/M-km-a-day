# Proposal

## Why

The “M km a day” challenge has a simple monthly distance rule, but participants need a quick way to record completed days and understand their progress. A month-first tracker makes the current challenge immediately actionable while keeping the yearly overview available for context.

## What Changes

- Open the tracker to the user's current local month and retain a year overview reachable from the month view.
- Remove the individual-day view. Let users tap today or a past date in the month calendar to toggle completion; animate the red SVG X when completing a date and keep future dates unavailable.
- Make each complete month tile in the year overview navigate to that month's view.
- Visually highlight today's cell in the current month view and the current month tile in the current-year overview.
- Show `N km a day` in the header and document title for month `N`, and `M km a day` at year level.
- Count each completed day as the fixed distance for its calendar month.
- Show distance completed and remaining in month and year views.
- Add cumulative progress graphs at the year and month levels, with labeled kilometer Y axes. The month graph stays within its calendar month; the year graph shows the total annual challenge target. In the current month and year, the completed-distance line ends at today and remains visibly drawn on the first day.
- Animate full-screen zoom navigation between year and month views with the View Transitions API: zoom in when opening a month and zoom out when returning to the year, while respecting the user's reduced-motion preference.
- Follow the device color scheme by default and allow a persistent light/dark override.
- Place theme selection and year navigation controls inside an accessible menu.
- Keep tracking data in the browser and support offline access.
- Host the static tracker on GitHub Pages.

## Capabilities

### New Capabilities

- `daily-distance-tracking`: Month-first calendar check-ins, challenge targets, progress summaries, and animated navigation between year and month views.
- `offline-access`: Access the tracker offline and retain tracking data locally in the browser.
- `appearance-preferences`: Follow the device color scheme by default and persist the user's light/dark theme override.

### Modified Capabilities

None.

## Impact

The repository currently has no application code or existing specs. This change will introduce the browser tracker and its local data, appearance preferences, and offline behavior, deployed as a static GitHub Pages site. No existing API or framework constrains the implementation.
