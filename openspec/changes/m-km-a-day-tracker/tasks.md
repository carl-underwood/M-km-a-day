# Tasks

## 1. App and local data foundation

- [ ] 1.1 Create the static HTML and CSS app shell and verify it loads from a local development server.
- [ ] 1.2 Implement calendar-date and distance calculations, including month lengths and leap years, and verify them with Node's built-in test runner.
- [ ] 1.3 Implement browser-local completion persistence under an app-specific namespaced key and verify saved dates survive reloads and invalid stored data is handled explicitly.
- [ ] 1.4 Implement persistence for the System/Light/Dark selection under a separate namespaced key and verify preference restoration with focused tests.

## 2. Calendar and progress views

- [ ] 2.1 Implement year, month, and day navigation with hand-drawn-style red SVG X marks and future completion controls unavailable; verify the interactions in a browser.
- [ ] 2.2 Implement covered and remaining distance summaries plus monthly and annual SVG graphs; verify month-boundary behavior, monthly target progression, and the annual target with focused tests.
- [ ] 2.3 Add system-following light/dark themes and a System/Light/Dark control; verify system preference changes, saved overrides, and restoring System in a browser.
- [ ] 2.4 Add zoom transitions between calendar levels and disable them for reduced-motion preferences; verify both motion settings in a browser.
- [ ] 2.5 Animate SVG X strokes only when a date is newly completed, render saved completions statically, and suppress the draw animation for reduced-motion preferences; verify all three behaviors in a browser.

## 3. Offline support and documentation

- [ ] 3.1 Add a PWA manifest and service worker that cache the app shell with GitHub Pages project paths; verify installation in a supported browser and offline launch with saved check-ins.
- [ ] 3.2 Configure GitHub Pages to publish the static app and verify the deployed HTTPS project URL serves the app, manifest, and service worker.
- [ ] 3.3 Update the README with local run, GitHub Pages deployment, and installation instructions, offline behavior, theme controls, motion accessibility, and local-data limitations; verify the documented checks in a supported browser.
