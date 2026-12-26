# Design

## Context

See `proposal.md` for motivation and `specs/` for the behavior contract. The repository currently contains no application code, framework, or runtime dependencies. The tracker is browser-only and has no server-side data source.

## Goals / Non-Goals

**Goals:**
- Keep the application small, understandable, and usable without a network connection after its initial load.
- Keep completion data on the user's browser and make date and distance calculations consistent across views.
- Respect the user's appearance and motion preferences.
- Avoid dependencies for rendering the calendar and progress graphs.

**Non-Goals:**
- Account creation, cloud synchronization, or sharing data between devices.
- Custom per-day distances, future planning, or week-level views.
- Automated backups or data transfer between browsers.

## Decisions

### Use static HTML, CSS, and vanilla JavaScript

The repository has no established framework, and the interface is a focused calendar and graph rather than a large application. Static files avoid introducing a build system and framework dependencies.

**Alternatives considered:** A UI framework could help if the app grows substantially, but currently adds setup and maintenance without a clear benefit.

### Persist date completion in browser local storage

Store completed dates as calendar-date identifiers (for example, `YYYY-MM-DD`) in `localStorage`, under an application-specific key such as `m-km-a-day:completed-dates:v1`. GitHub Pages project sites use paths under an owner's `github.io` origin, so other project sites for that owner share origin storage; the namespace prevents key collisions. The data volume is small, and local storage is sufficient for daily completion flags across years. Derive distances from the date rather than persisting duplicated totals, so corrections to a date immediately update all summaries and graphs.

**Alternatives considered:** IndexedDB supports larger structured datasets but is unnecessary for a small set of date flags. A server database conflicts with the local-only requirement and would add an online dependency.

### Follow system appearance with an optional saved override

Use the device's `prefers-color-scheme` setting when the saved theme preference is `system` (the default), and update the interface if the device preference changes. Offer System, Light, and Dark choices; persist the selection under a separate namespaced local-storage key such as `m-km-a-day:theme:v1`.

**Alternatives considered:** A single toggle cannot clearly restore automatic device following after a manual override. A theme framework or library is unnecessary for the small set of app colors.

### Deploy the static app on GitHub Pages

Serve the app over HTTPS using GitHub Pages. Account for the repository path in asset URLs, the PWA manifest's launch URL and scope, and the service-worker registration so they work on a project site as well as localhost.

**Alternatives considered:** A separate hosting service is unnecessary for a static app and would add configuration without a current requirement.

### Make the tracker installable and cache its application shell

Provide a web app manifest with the tracker name, launch URL, display mode, and required icons so supported browsers can offer installation. Use a service worker to cache the static HTML, CSS, JavaScript, and any local assets needed by the tracker. After the first successful online load and cache setup, serve the app shell from that cache when offline. No challenge data needs to be sent over the network.

The app must be served from a secure context (HTTPS, or localhost during development) for service-worker use and PWA installation. Installation availability depends on browser and platform support.

**Alternatives considered:** Relying only on browser caching does not provide a reliable offline guarantee. A hosted backend or synchronization layer is outside the local-first scope.

### Animate view navigation and completion marks accessibly

Use a CSS zoom transition for navigation between year, month, and day views. Render a completion mark as an inline SVG with two slightly irregular red strokes and rounded ends; animate the stroke drawing only when a date changes to complete, and render saved completions in their final state without replaying it. Treat the SVG as decorative to assistive technology while the date control exposes its completion state.

Disable both non-essential animations when `prefers-reduced-motion: reduce` is active so the browser preference is honored without requiring a separate setting.

**Alternatives considered:** A text glyph cannot provide the hand-drawn stroke appearance. JavaScript animation libraries add dependencies for effects that CSS can provide. Leaving animations enabled for all users would ignore the reduced-motion preference.

### Defer requesting persistent origin storage

Do not call `navigator.storage.persist()` in the initial version. It is compatible with `localStorage`, but requests persistence for the origin rather than an individual repository path; on GitHub Pages that origin can be shared by multiple projects under the same owner. The request may be denied, and even a grant does not prevent users from explicitly clearing site data. Reconsider if automatic eviction becomes a demonstrated concern.

### Render progress graphs with SVG

Use native SVG to draw monthly and annual cumulative distance series and their dashed target lines. This avoids a charting dependency while supporting accessible labels and scalable rendering.

**Alternatives considered:** Canvas is suitable for dense interactive charts, but the tracker has simple series and benefits from SVG's inspectable elements. A chart library is not needed for the required graphs.

### Use the user's local calendar date for day boundaries

Interpret today, past/future dates, month boundaries, and date selection in the browser's local calendar. Use calendar arithmetic for month lengths and leap years; do not derive a date by dividing elapsed milliseconds by 24 hours, which can be incorrect around daylight-saving changes.

For a month graph, the dashed target advances by that month's daily target for each calendar day. For a year graph, the dashed line is the full annual challenge target: the sum of each month's day count multiplied by its month number.

## Risks / Trade-offs

- **Browser data can be lost** if site data or the browser profile is cleared; local-only storage has no automatic backup. Make the local-only limitation clear; export/import can be considered separately.
- **GitHub Pages project sites share origin storage** across repositories for the same owner; use an application-specific key namespace to prevent collisions.
- **Offline use depends on successful cache setup** and a browser that supports service workers. Keep the app shell self-contained and ensure the online load completes cache installation before claiming offline readiness.
- **PWA installation varies by browser and platform**; provide the standard manifest and service-worker requirements, but describe installation only for supported environments.
- **Local date settings can change** when the user travels or changes time zones. Using local calendar dates aligns the challenge with the user's day, but a completion date is interpreted in the browser's current local calendar.

## Migration Plan

There is no existing application or user data to migrate. Deploy the static app to GitHub Pages over HTTPS; the manifest enables installation in supported browsers, and the service worker will cache its shell after the first successful online load. To roll back, remove the service worker registration and cached assets; the local completion data may remain in browser storage.
