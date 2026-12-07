/* Shared caching for the Country Vision service workers (imported by /sw.js
 * and /portal-sw.js via importScripts).
 *
 * Caching only runs when the worker is registered with ?cache=1, which the
 * app does in production builds only — in `next dev` the bundles change on
 * every save and a cache would serve stale code.
 *
 * Rules:
 * - /_next/static/*     cache-first (file names are content-hashed, never change)
 * - page loads          network-first, falling back to the last copy, then /offline.html
 * - /assets/images/*    stale-while-revalidate, capped
 * - anything else — all /api/* calls, auth, bookings, orders — never cached.
 */

/* Bump when this file's logic changes so old page caches are dropped. */
const CV_SW_VERSION = "1";
const CV_STATIC_CACHE = "cv-static";
const CV_OFFLINE_URL = "/offline.html";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- called from sw.js / portal-sw.js after importScripts
function cvSetupCaching({ app, ignorePath }) {
  const cachingOn = new URL(self.location.href).searchParams.get("cache") === "1";
  const pagesCache = `cv-${app}-pages-v${CV_SW_VERSION}`;
  const imagesCache = `cv-${app}-images-v${CV_SW_VERSION}`;
  const mine = new Set([pagesCache, imagesCache]);

  self.addEventListener("message", (event) => {
    if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
  });

  self.addEventListener("install", (event) => {
    if (!cachingOn) return;
    event.waitUntil(caches.open(pagesCache).then((c) => c.add(new Request(CV_OFFLINE_URL, { cache: "reload" }))));
  });

  self.addEventListener("activate", (event) => {
    event.waitUntil(
      (async () => {
        const names = await caches.keys();
        await Promise.all(
          names
            // Only this app's old versions — the other app's caches and the shared static cache stay.
            .filter((n) => n.startsWith(`cv-${app}-`) && !mine.has(n))
            .concat(cachingOn ? [] : names.filter((n) => n.startsWith(`cv-${app}-`)))
            .map((n) => caches.delete(n)),
        );
        await self.clients.claim();
      })(),
    );
  });

  if (!cachingOn) return;

  self.addEventListener("fetch", (event) => {
    const req = event.request;
    if (req.method !== "GET") return;
    const url = new URL(req.url);
    const sameOrigin = url.origin === self.location.origin;

    if (sameOrigin && ignorePath && ignorePath(url.pathname)) return;
    if (sameOrigin && url.pathname.startsWith("/api/")) return;

    if (sameOrigin && url.pathname.startsWith("/_next/static/")) {
      event.respondWith(cacheFirst(req, CV_STATIC_CACHE, 400));
      return;
    }

    if (req.mode === "navigate" && sameOrigin) {
      event.respondWith(networkFirstPage(req, pagesCache));
      return;
    }

    if (sameOrigin && req.destination === "image" && url.pathname.startsWith("/assets/images/")) {
      event.respondWith(staleWhileRevalidate(req, imagesCache, 80));
    }
  });
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((k) => cache.delete(k)));
}

function cacheable(res) {
  return res && (res.ok || res.type === "opaque");
}

async function cacheFirst(req, cacheName, max) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    await cache.put(req, res.clone());
    trim(cacheName, max);
  }
  return res;
}

async function networkFirstPage(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    // Only plain successful pages — never redirects or error pages.
    if (res.ok && res.type === "basic") {
      await cache.put(req, res.clone());
      trim(cacheName, 30);
    }
    return res;
  } catch {
    return (
      (await cache.match(req, { ignoreSearch: true })) ||
      (await cache.match(CV_OFFLINE_URL)) ||
      new Response("You're offline.", { status: 503, headers: { "Content-Type": "text/plain" } })
    );
  }
}

async function staleWhileRevalidate(req, cacheName, max) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const fresh = fetch(req)
    .then(async (res) => {
      if (cacheable(res)) {
        await cache.put(req, res.clone());
        trim(cacheName, max);
      }
      return res;
    })
    .catch(() => undefined);
  return hit || (await fresh) || Response.error();
}
