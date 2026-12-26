# Proposal

## Why

The “M km a day” challenge has a simple monthly distance rule, but participants need a convenient way to record completed days and understand their progress. A browser-based tracker will make daily check-ins and progress visible across the year, including when the user is offline.

## What Changes

- Add year, calendar-month, and day views for the challenge.
- Let users mark today or past days complete; show a hand-drawn-style red X that animates on check-off, and keep future days visible but not editable.
- Count each completed day as the fixed distance for its calendar month.
- Show distance completed and remaining at each view level.
- Add cumulative progress graphs at the year and month levels. The month graph stays within its calendar month; the year graph shows the total annual challenge target.
- Animate zoom navigation between year, month, and day views while respecting the user's reduced-motion preference.
- Follow the device color scheme by default and allow a persistent light/dark override.
- Keep tracking data in the browser and support offline access.
- Host the static tracker on GitHub Pages.

## Capabilities

### New Capabilities

- `daily-distance-tracking`: Calendar check-ins, challenge targets, progress summaries, and animated navigation across year, month, and day views.
- `offline-access`: Access the tracker offline and retain tracking data locally in the browser.
- `appearance-preferences`: Follow the device color scheme by default and persist the user's light/dark theme override.

### Modified Capabilities

None.

## Impact

The repository currently has no application code or existing specs. This change will introduce the browser tracker and its local data, appearance preferences, and offline behavior, deployed as a static GitHub Pages site. No existing API or framework constrains the implementation.
