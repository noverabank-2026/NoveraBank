const CACHE_VERSION = "novera-pwa-v3";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) =>
            caches.delete(cacheName),
          ),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") {
    return;
  }

  /*
   * Never intercept:
   * - API requests
   * - Next.js JavaScript and CSS files
   * - page navigations
   * - authenticated banking data
   */
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_next/") ||
    request.mode === "navigate"
  ) {
    event.respondWith(fetch(request));
    return;
  }

  /*
   * Keep all remaining requests network-only.
   * This prevents stale application code.
   */
  event.respondWith(fetch(request));
});