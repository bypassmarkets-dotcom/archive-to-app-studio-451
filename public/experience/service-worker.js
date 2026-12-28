const SCOPE_URL = new URL(self.registration.scope);
const MANIFEST_URL = new URL("asset-manifest.json", SCOPE_URL).href;
const MANIFEST_CACHE = "wsm-map-manifest-v1";
let manifestPromise;

async function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = (async () => {
      const cache = await caches.open(MANIFEST_CACHE);
      let response = await cache.match(MANIFEST_URL);

      try {
        const fresh = await fetch(MANIFEST_URL, { cache: "no-store" });
        if (fresh.ok) {
          response = fresh.clone();
          await cache.put(MANIFEST_URL, response.clone());
        }
      } catch {
        // Keep the last working map if a visitor briefly loses their connection.
      }

      if (!response?.ok) throw new Error("Map asset manifest is unavailable.");
      const value = await response.json();
      if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw new Error("Map asset manifest is invalid.");
      }
      return value;
    })();
  }
  return manifestPromise;
}

self.addEventListener("install", (event) => {
  event.waitUntil(loadManifest().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== SCOPE_URL.origin || !requestUrl.pathname.startsWith(SCOPE_URL.pathname)) {
    return;
  }

  event.respondWith(
    (async () => {
      try {
        const assets = await loadManifest();
        const assetUrl = assets[requestUrl.pathname];
        if (typeof assetUrl !== "string") return fetch(event.request);

        const destination = new URL(assetUrl, SCOPE_URL);
        if (
          destination.protocol !== "https:" &&
          destination.origin !== SCOPE_URL.origin
        ) {
          return new Response("Map asset URL is not secure.", { status: 502 });
        }
        return await fetch(destination.href, {
          credentials: "omit",
          redirect: "follow",
          signal: event.request.signal,
        });
      } catch {
        return new Response("The map asset could not be loaded. Please try again.", {
          status: 502,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })(),
  );
});