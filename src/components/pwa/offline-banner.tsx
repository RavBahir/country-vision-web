"use client";

import { WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOnline } from "@/lib/pwa/use-online";

/** Shown only while the device is offline. */
export function OfflineBanner({ message, className }: { message: string; className?: string }) {
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-2 bg-[#F1E7D8] px-4 py-2.5 text-[13px] font-semibold text-[#8A6A4A] sm:px-8",
        className,
      )}
    >
      <WifiOff size={15} className="flex-none" aria-hidden />
      <span>{message}</span>
    </div>
  );
}
