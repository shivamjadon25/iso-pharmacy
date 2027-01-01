"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, CheckCircle2, AlertTriangle, Info, ShieldAlert } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export interface BellNotificationItem {
  id: string;
  title: string;
  message: string;
  time?: string | Date | null;
  type?: "info" | "warning" | "success" | "security";
  onClick?: () => void;
}

export function NotificationBell({
  items,
  hasUnread,
  unreadCount,
  emptyText = "You're all caught up. No notifications.",
  storageKey = "isopharmacy-cleared-notifs",
}: {
  items: BellNotificationItem[];
  hasUnread?: boolean;
  unreadCount?: number;
  emptyText?: string;
  storageKey?: string;
}) {
  const [open, setOpen] = useState(false);
  const [clearedIds, setClearedIds] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setClearedIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const visibleItems = items.filter((item) => !clearedIds.includes(item.id));

  function handleClearAll() {
    const merged = Array.from(new Set([...clearedIds, ...items.map((i) => i.id)]));
    setClearedIds(merged);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(merged));
    } catch {
      // ignore storage errors
    }
  }

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const count =
    visibleItems.length === 0
      ? 0
      : unreadCount !== undefined
      ? Math.min(unreadCount, visibleItems.length)
      : hasUnread
      ? visibleItems.length
      : 0;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-700 shadow-xs transition-colors hover:bg-[#eef7f5] hover:text-[#073431]"
      >
        <Bell className="h-4 w-4" />
        {count > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 bg-[#f4fbf9] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#073431]">
                Notifications
              </span>
              <span className="rounded-full bg-[#073431] px-2 py-0.5 text-[10px] font-semibold text-white">
                {visibleItems.length}
              </span>
            </div>
            {visibleItems.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-[11px] font-semibold text-slate-500 hover:text-red-600 transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {visibleItems.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                {emptyText}
              </div>
            ) : (
              visibleItems.map((item) => {
                const Icon =
                  item.type === "warning"
                    ? AlertTriangle
                    : item.type === "success"
                    ? CheckCircle2
                    : item.type === "security"
                    ? ShieldAlert
                    : Info;
                const iconClass =
                  item.type === "warning"
                    ? "bg-amber-50 text-amber-600"
                    : item.type === "success"
                    ? "bg-emerald-50 text-emerald-600"
                    : item.type === "security"
                    ? "bg-red-50 text-red-600"
                    : "bg-sky-50 text-sky-600";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      item.onClick?.();
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                      item.onClick ? "hover:bg-[#f4fbf9] cursor-pointer" : "cursor-default"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-slate-900">
                        {item.title}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                        {item.message}
                      </p>
                      {item.time && (
                        <div className="mt-1 text-[10px] text-slate-400">
                          {formatDateTime(item.time)}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
