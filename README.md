# M km a day

Run the M km a day challenge: complete each day with a distance in kilometers equal to the calendar month (1 km per day in January, 5 km per day in May, and so on).

## Run locally

Requirements: Node.js and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:4173](http://localhost:4173). The app and its development server use Node.js; no build step or Python installation is needed.

Run the unit and browser tests with:

```sh
npm test
npm run test:browser
```

The Playwright browser dependencies are included in the repository's devcontainer image. When running outside that container, install the browser required by Playwright with `npx playwright install chromium`.

## Navigate and review progress

The tracker opens to the current local month. Tap today or a past date to complete it; tap it again to undo. Future dates are disabled. A red SVG X draws when a date is newly completed. Completed dates count the distance associated with their calendar month. Monthly and annual progress graphs show cumulative distance, a dashed target, and a kilometer-labeled Y axis.

Use **[year] Overview** to open the year overview. Every part of a month tile opens that month. Today is outlined in its month view, and the current month is outlined in the current-year overview. The header and browser title show the month's daily target (for example, **12 km a day**) in month view and **M km a day** in year view.

The burger menu contains the System/Light/Dark theme selector and, in the year view, the previous/next year controls. Year/month navigation uses a full-screen zoom transition when supported; the app skips it for reduced-motion preferences and browsers without the View Transitions API.

## Deploy to GitHub Pages

The `Deploy static app to GitHub Pages` workflow publishes the app to the `main` branch's Pages site after a push. For the first deployment, open the repository's **Settings → Pages** and set the publishing source to **GitHub Actions**. The workflow can also be started manually from the **Actions** tab.

This repository's project site URL is <https://carl-underwood.github.io/M-km-a-day/>. The app uses relative asset, manifest, and service-worker URLs so the same files work from the repository's project path.

After deployment, verify that the HTTPS URL loads, the browser can read `manifest.webmanifest`, and the service worker is active. The browser's installation control is available only on supported browsers and platforms. On iPhone and iPad, use Safari's **Share > Add to Home Screen**; its icon comes from the 180x180 Apple touch icon linked in the page head.

## Offline use and installation

Open the deployed site while online and allow the service worker to finish its first installation. After the app shell has been cached, reopen the site offline or install it through the browser's app-install control. Offline use and installation depend on browser support and a successful initial cache setup.

### Service worker cache version

The cache name is set by `CACHE_NAME` in [service-worker.js](./service-worker.js). Increment its version suffix when changing a cached app-shell file or the caching behavior; activation removes older caches with the same prefix. Changes outside the cached app shell do not need a cache-version bump.

Completed dates and the theme choice are saved in this browser's local storage. They do not sync to another browser or device. Clearing site data or losing the browser profile removes the saved challenge history and preference; there is no server-side copy or automatic backup.

## Appearance and motion

Open the burger menu and use the **Theme** control to choose **System**, **Light**, or **Dark**. System follows the device's current color-scheme preference; Light and Dark are saved locally.

Calendar navigation and newly checked completion marks use brief animations. The app disables these animations when the device requests reduced motion.
