# Tasks

## 1. App and local data foundation

- [x] 1.1 Create the static HTML and CSS app shell and verify it loads from a local development server.
- [x] 1.2 Implement calendar-date and distance calculations, including month lengths and leap years, and verify them with Node's built-in test runner.
- [x] 1.3 Implement browser-local completion persistence under an app-specific namespaced key and verify saved dates survive reloads and invalid stored data is handled explicitly.
- [x] 1.4 Implement persistence for the System/Light/Dark selection under a separate namespaced key and verify preference restoration with focused tests.

## 2. Calendar and progress views

- [x] 2.1 Remove the individual-day view and let month-view date cells toggle completion directly, keeping future dates unavailable; verify completing, undoing, persistence, and future-date behavior in a browser.
- [x] 2.2 Implement covered and remaining distance summaries plus monthly and annual SVG graphs with kilometer-labeled Y axes; verify month-boundary behavior, monthly target progression, and the annual target with focused tests.
- [x] 2.3 Add system-following light/dark themes and place the theme selector and year navigation inside an accessible burger menu; verify system preference changes, saved overrides, and restoring System in a browser.
- [x] 2.4 Add full-screen View Transitions API zoom-in navigation from year to month and zoom-out navigation from month to year only, respecting reduced-motion preferences and falling back when unsupported; verify both directions, motion settings, and fallback in a browser.
- [ ] 2.5 Animate SVG X strokes when a month-view date is newly completed, render saved completions statically, and suppress the draw animation for reduced-motion preferences; verify all three behaviors in a browser.
- [x] 2.6 Open directly to the current local month, make every part of each year-view month tile navigate to that month, and update the app header and document title for month/year views; verify initial view, navigation, and titles in a browser.
- [x] 2.7 Highlight today's cell in the current month and the current month tile in the current-year overview with accessible current-period labels; verify highlights appear only for current local periods in a browser.
- [x] 2.8 End the current month/year completed-distance graph line at today, retain a visible segment on the first day, and keep full lines for non-current periods; verify current-day cutoffs and first-day rendering in a browser.

## 3. Offline support and documentation

- [x] 3.1 Add a PWA manifest with a graph-style SVG app icon and required raster sizes, plus a service worker that caches the app shell with GitHub Pages project paths; verify installation in a supported browser and offline launch with saved check-ins.
- [ ] 3.2 Configure GitHub Pages to publish the static app and verify the deployed HTTPS project URL serves the app, manifest, and service worker.
- [x] 3.3 Update the README with local run, GitHub Pages deployment, and installation instructions, offline behavior, menu-based theme controls, motion accessibility, and local-data limitations; verify the documented checks in a supported browser.
- [x] 3.4 Update the README for month-first startup, direct date toggles, current-period highlights, dynamic titles, and favicon behavior; verify the documented local checks in a supported browser.
