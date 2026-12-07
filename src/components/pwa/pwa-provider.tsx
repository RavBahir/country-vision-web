"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { appKindFor, registerAppServiceWorker, swSupported, type AppKind } from "@/lib/pwa/sw-registration";

/* ---------- install prompt ----------
 * Chrome/Edge/Android fire `beforeinstallprompt` once, early — often before
 * React has mounted — so it's caught at module load and kept here. */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installed = false;
const installListeners = new Set<() => void>();
const emitInstall = () => installListeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // we show our own "Install app" button instead of the mini-infobar
    deferredPrompt = e as BeforeInstallPromptEvent;
    emitInstall();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installed = true;
    emitInstall();
  });
}

const subscribeInstall = (cb: () => void) => {
  installListeners.add(cb);
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", cb);
  return () => {
    installListeners.delete(cb);
    mq.removeEventListener("change", cb);
  };
};

function readStandalone() {
  return (
    installed ||
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** iPhone/iPad Safari has no install prompt — people add it from the Share menu. */
function readIos() {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

interface PwaState {
  app: AppKind;
  /** Running as the installed app. */
  standalone: boolean;
  /** The browser can show its native install dialog right now. */
  canPrompt: boolean;
  /** iOS Safari, not installed — show "Add to Home Screen" steps instead. */
  needsIosSteps: boolean;
  promptInstall: () => Promise<boolean>;
}

const PwaContext = createContext<PwaState | null>(null);

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) throw new Error("usePwa must be used inside <PwaProvider>");
  return ctx;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const app = appKindFor(pathname);
  const standalone = useSyncExternalStore(subscribeInstall, readStandalone, () => false);
  const canPrompt = useSyncExternalStore(subscribeInstall, () => !!deferredPrompt, () => false);
  const ios = useSyncExternalStore(subscribeInstall, readIos, () => false);

  useServiceWorker(app);

  const promptInstall = useCallback(async () => {
    const e = deferredPrompt;
    if (!e) return false;
    await e.prompt();
    const { outcome } = await e.userChoice;
    deferredPrompt = null;
    emitInstall();
    return outcome === "accepted";
  }, []);

  const value = useMemo<PwaState>(
    () => ({ app, standalone, canPrompt: canPrompt && !standalone, needsIosSteps: ios && !standalone, promptInstall }),
    [app, standalone, canPrompt, ios, promptInstall],
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

/* ---------- service worker + "new version" prompt ---------- */

const UPDATE_CHECK_MS = 30 * 60_000;

function useServiceWorker(app: AppKind) {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const reloading = useRef(false);
  // controllerchange also fires on a first install (clients.claim) — only reload when the person asked for it.
  const updateRequested = useRef(false);

  useEffect(() => {
    if (!swSupported()) return;
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const onControllerChange = () => {
      if (reloading.current || !updateRequested.current) return;
      reloading.current = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    void registerAppServiceWorker(app).then((reg) => {
      if (!reg || cancelled) return;
      // Only an *update* waits — on the very first install there's no controller and nothing to prompt.
      const offer = (sw: ServiceWorker | null) => sw && navigator.serviceWorker.controller && setWaiting(sw);
      offer(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        sw?.addEventListener("statechange", () => sw.state === "installed" && offer(sw));
      });
      timer = setInterval(() => void reg.update().catch(() => undefined), UPDATE_CHECK_MS);
    });

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, [app]);

  useEffect(() => {
    if (!waiting) return;
    // A toast the person chooses to act on — never a surprise reload mid-booking or mid-edit.
    const id = toast("A new version of Country Vision is ready.", {
      duration: Infinity,
      action: {
        label: "Reload",
        onClick: () => {
          updateRequested.current = true;
          waiting.postMessage({ type: "SKIP_WAITING" });
        },
      },
    });
    return () => void toast.dismiss(id);
  }, [waiting]);
}
