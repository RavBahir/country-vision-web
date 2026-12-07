/* Country Vision Portal service worker — scope "/portal".
 * Makes "Country Vision Portal" installable and opens to an offline page
 * instead of the browser's error screen. Portal API data is never cached. */

importScripts("/sw-common.js");

cvSetupCaching({ app: "portal" });
