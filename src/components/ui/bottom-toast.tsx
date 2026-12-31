"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";

export function BottomToast({
  toast,
  onClose,
}: {
  toast: { type: "ok" | "err"; msg: string } | null;
  onClose: () => void;
}) {
  if (!toast) return null;
  const ok = toast.type === "ok";

  return (
    <div className="fixed bottom-5 right-5 z-[110] max-w-sm w-[calc(100vw-2.5rem)] iso-toast-in">
      <div
        role="status"
        aria-live="polite"
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-2xl ${
          ok
            ? "border-emerald-200 bg-[#073431] text-white"
            : "border-red-200 bg-red-600 text-white"
        }`}
      >
        {ok ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#dcf5b0]" />
        ) : (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-white" />
        )}
        <p className="flex-1 text-xs font-medium leading-relaxed">{toast.msg}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="rounded-lg p-0.5 text-white/70 hover:bg-white/15 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
