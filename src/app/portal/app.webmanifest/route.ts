import { manifestResponse, portalManifest } from "@/lib/pwa/manifests";

/** Portal web app manifest — linked from the portal layout's metadata, overriding the public one. */
export function GET() {
  return manifestResponse(portalManifest);
}
