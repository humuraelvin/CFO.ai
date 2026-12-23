"use client";

import clsx from "clsx";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useWallet } from "@/lib/store";

export function Toasts() {
  const { toasts, dismissToast } = useWallet();
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={clsx(
            "fade-up pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-elev/95 p-3.5 shadow-2xl backdrop-blur",
            t.tone === "success" && "border-accent/30",
            t.tone === "warn" && "border-warn/30",
            t.tone === "info" && "border-line-strong",
          )}
        >
          <span className={clsx("mt-0.5", t.tone === "success" && "text-accent", t.tone === "warn" && "text-warn", t.tone === "info" && "text-eth")}>
            {t.tone === "success" ? <CheckCircle2 className="size-4" /> : t.tone === "warn" ? <AlertTriangle className="size-4" /> : <Info className="size-4" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-fg">{t.title}</span>
            {t.body && <span className="mt-0.5 block text-xs text-muted">{t.body}</span>}
          </span>
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="focus-ring rounded-full p-1 text-dim hover:text-fg">
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
