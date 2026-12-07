import { manifestResponse, publicManifest } from "@/lib/pwa/manifests";

/** Public-site web app manifest — linked from the root layout's metadata. */
export function GET() {
  return manifestResponse(publicManifest);
}
