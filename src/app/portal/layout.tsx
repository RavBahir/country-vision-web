import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import PortalShell from "./PortalShell";

/** Makes /portal its own installable app ("Country Vision Portal"): its own manifest and Home Screen title. */
export const metadata: Metadata = {
  title: { default: "Client Portal | Country Vision", template: "%s | Country Vision" },
  manifest: "/portal/app.webmanifest",
  appleWebApp: { capable: true, title: "CV Portal", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#FAF5EE",
};

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <PortalShell>{children}</PortalShell>;
}