"use client";

/**
 * One place that registers the app's service workers, so the PWA provider
 * always uses the same script URL and scope — a different URL would count
 * as a new worker and trigger an update.
 */
export type AppKind = "public" | "portal";

const WORKERS: Record<AppKind, { script: string; scope: string }> = {
  public: { script: "/sw.js", scope: "/" },
  portal: { script: "/portal-sw.js", scope: "/portal" },
};

/** Offline caching only in production builds; in `next dev` bundles change on every save. */
const CACHE_QUERY = process.env.NODE_ENV === "production" ? "?cache=1" : "";

export const swSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator;

export const appKindFor = (pathname: string): AppKind =>
  pathname === "/portal" || pathname.startsWith("/portal/") ? "portal" : "public";

const pending: Partial<Record<AppKind, Promise<ServiceWorkerRegistration | null>>> = {};

export function registerAppServiceWorker(kind: AppKind): Promise<ServiceWorkerRegistration | null> {
  if (!swSupported()) return Promise.resolve(null);
  pending[kind] ??= (async () => {
    try {
      const { script, scope } = WORKERS[kind];
      return await navigator.serviceWorker.register(`${script}${CACHE_QUERY}`, { scope, updateViaCache: "none" });
    } catch (err) {
      console.warn(`[pwa] could not register the ${kind} service worker`, err);
      pending[kind] = undefined;
      return null;
    }
  })();
  return pending[kind]!;
}
