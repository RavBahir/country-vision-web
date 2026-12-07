/* Country Vision public-site service worker — scope "/".
 * Makes the site installable and keeps already-visited pages viewable offline.
 * /portal has its own worker (/portal-sw.js); its pages are skipped here in
 * case this one is registered on a device that never opened the portal. */

importScripts("/sw-common.js");

cvSetupCaching({
  app: "public",
  ignorePath: (path) => path === "/portal" || path.startsWith("/portal/"),
});
