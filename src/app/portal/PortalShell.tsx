"use client";

import { OfflineBanner } from "@/components/pwa/offline-banner";
import { useSession } from "@/modules/auth/session";
import TopNav from "@/modules/layout/Header";
import Sidebar from "@/modules/layout/Sidebar";
import { allRoutes } from "@/routes/routes";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const PORTAL_LOGIN_PATH = allRoutes.PORTAL + allRoutes.LOGIN;

export default function PortalShell({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const isLoginRoute = pathname === PORTAL_LOGIN_PATH;

  const { isLoading, isAuthenticated } = useSession();

  useEffect(() => {
    if (isLoginRoute) return;
    if (!isLoading && !isAuthenticated) router.replace(allRoutes.LOGIN);
  }, [isLoading, isAuthenticated, router, isLoginRoute]);

  useEffect(() => {
    if (isLoginRoute && isAuthenticated) router.replace(allRoutes.PORTAL + allRoutes.DASHBOARD);
  }, [isLoginRoute, isAuthenticated, router]);

  // The staff sign-in page is its own full-page layout — no sidebar/top bar, no auth gate.
  if (isLoginRoute) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#FAF5EE] text-[#1F1A15]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-90 focus:rounded-full focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <OfflineBanner message="You're offline. Changes you make won't save until the connection is back." />
      <div className="mx-auto flex gap-6 p-4 lg:p-6">
        {/* desktop sidebar */}
        <Sidebar drawer={drawer} setDrawer={setDrawer} />

        <div className="min-w-0 flex-1">
          {/* top bar */}

          <TopNav drawer={drawer} setDrawer={setDrawer} />

          <main id="main" className="mt-6 pb-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
