"use client";

import { useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { Modal } from "@/components/portal/UI";
import { cn } from "@/lib/utils";
import { usePwa } from "./pwa-provider";

/**
 * "Install app" — the browser's own install dialog on Chrome/Edge/Android,
 * or the Add to Home Screen steps on iPhone/iPad. Renders nothing once
 * installed or where neither applies (e.g. desktop Safari, Firefox).
 */
export function InstallAppButton({
  label = "Install app",
  className,
  onDismiss,
}: {
  label?: string;
  className?: string;
  /** Shows a small × that hides the button (the caller remembers the choice). */
  onDismiss?: () => void;
}) {
  const { app, canPrompt, needsIosSteps, promptInstall } = usePwa();
  const [iosOpen, setIosOpen] = useState(false);
  if (!canPrompt && !needsIosSteps) return null;

  const appName = app === "portal" ? "Country Vision Portal" : "Country Vision";

  return (
    <>
      <span className={cn("inline-flex items-center rounded-full bg-[#F1E7D8] text-[#1F1A15]", className)}>
        <button
          type="button"
          onClick={() => (canPrompt ? void promptInstall() : setIosOpen(true))}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold hover:bg-[#E6D9C6]"
          title={`Install ${appName} on this device`}
        >
          <Download size={14} aria-hidden /> {label}
        </button>
        {onDismiss && (
          <button
            type="button"
            aria-label="Hide install button"
            onClick={onDismiss}
            className="mr-1 flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#E6D9C6]"
          >
            <X size={13} />
          </button>
        )}
      </span>

      <Modal open={iosOpen} onClose={() => setIosOpen(false)} title={`Add ${appName} to your Home Screen`}>
        <ol className="flex flex-col gap-3 text-[14px]">
          <li className="flex items-start gap-3">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#F1E7D8]">
              <Share size={15} aria-hidden />
            </span>
            <span>
              In Safari, tap <strong>Share</strong> (the square with an arrow, at the bottom or top of the screen).
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[#F1E7D8]">
              <SquarePlus size={15} aria-hidden />
            </span>
            <span>
              Scroll down and tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.
            </span>
          </li>
        </ol>
      </Modal>
    </>
  );
}
