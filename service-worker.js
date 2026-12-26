const CACHE_NAME = "m-km-a-day-shell-v15";
const APP_SCOPE = new URL("./", self.location.href);
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./icon.svg",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./src/app.mjs",
  "./src/date-utils.mjs",
  "./src/completion-store.mjs",
  "./src/theme-preference.mjs",
  "./src/progress-utils.mjs",
].map((path) => new URL(path, APP_SCOPE).href);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("m-km-a-day-shell-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const requestUrl = new URL(request.url);
  if (
    request.method !== "GET" ||
    requestUrl.origin !== APP_SCOPE.origin ||
    !requestUrl.pathname.startsWith(APP_SCOPE.pathname)
  ) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      if (request.mode === "navigate") {
        try {
          const response = await fetch(request);
          if (response.ok) {
            await cache.put(request, response.clone());
            return response;
          }
        } catch (error) {
          const offlineResponse =
            (await cache.match(request)) ??
            (await cache.match(new URL("./index.html", APP_SCOPE).href));
          if (offlineResponse) {
            return offlineResponse;
          }
          throw error;
        }
      }

      const cachedResponse = await cache.match(request);
      return cachedResponse ?? fetch(request);
    })(),
  );
});
