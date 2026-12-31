"use client";

import { Check } from "lucide-react";

/**
 * Unambiguous ON/OFF toggle card so admins and owners can clearly see
 * whether any setting or permission is currently enabled or disabled.
 */
export function ToggleCard({
  checked,
  onChange,
  label,
  description,
  accent = "emerald",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  accent?: "emerald" | "blue" | "slate";
}) {
  const activeBorder =
    accent === "blue"
      ? "border-blue-600 bg-blue-50/40"
      : accent === "slate"
      ? "border-slate-900 bg-slate-50"
      : "border-emerald-600 bg-emerald-50/40";

  const activePill =
    accent === "blue"
      ? "bg-blue-600 text-white"
      : accent === "slate"
      ? "bg-slate-900 text-white"
      : "bg-emerald-600 text-white";

  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={`flex w-full items-start justify-between gap-3 rounded-xl border-2 p-3.5 text-left transition-all ${
        checked
          ? activeBorder
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
          {checked && (
            <span
              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${activePill}`}
            >
              <Check className="h-2.5 w-2.5" />
            </span>
          )}
          <span className="truncate">{label}</span>
        </div>
        {description && (
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            {description}
          </p>
        )}
      </div>
      <span
        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
          checked ? activePill : "bg-slate-100 text-slate-500"
        }`}
      >
        {checked ? "ON" : "OFF"}
      </span>
    </button>
  );
}
