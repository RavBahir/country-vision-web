import type { MetadataRoute } from "next";

/**
 * Two installable apps from one codebase:
 * - Public site ("Country Vision"): the marketing & booking site, whole origin.
 * - Portal ("Country Vision Portal"): /portal only, opens on the staff dashboard.
 * The scopes keep them apart — a portal install never wanders onto the public
 * site and vice versa. Colours match the cream/charcoal palette used across the app.
 */
const BG = "#FAF5EE";

export const publicManifest: MetadataRoute.Manifest = {
  id: "/",
  name: "Country Vision Eyecare",
  short_name: "Country Vision",
  description: "Book eye exams, browse frames, and manage your visits — Country Vision Eyecare.",
  start_url: "/?source=pwa",
  scope: "/",
  display: "standalone",
  orientation: "portrait",
  background_color: BG,
  theme_color: BG,
  categories: ["health", "shopping", "business"],
  icons: [
    { src: "/icons/public-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icons/public-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icons/public-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

export const portalManifest: MetadataRoute.Manifest = {
  id: "/portal",
  name: "Country Vision Portal",
  short_name: "CV Portal",
  description: "Appointments, orders and patient records for Country Vision staff.",
  start_url: "/portal/dashboard?source=pwa",
  // No trailing slash, so the /portal dashboard itself is inside the app.
  scope: "/portal",
  display: "standalone",
  background_color: BG,
  theme_color: BG,
  categories: ["business", "medical"],
  icons: [
    { src: "/icons/portal-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icons/portal-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icons/portal-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
  shortcuts: [
    { name: "Dashboard", url: "/portal/dashboard", icons: [{ src: "/icons/portal-192.png", sizes: "192x192" }] },
    { name: "Appointments", url: "/portal/appointments", icons: [{ src: "/icons/portal-192.png", sizes: "192x192" }] },
    { name: "Orders", url: "/portal/orders", icons: [{ src: "/icons/portal-192.png", sizes: "192x192" }] },
  ],
};

export function manifestResponse(manifest: MetadataRoute.Manifest) {
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
}
