"use client";

import type { ReactNode } from "react";

const TONE_MAP = {
  lime: {
    bg: "#dcf5b0",
    bar: "rgba(17, 56, 42, 0.22)",
    barStrong: "rgba(17, 56, 42, 0.78)",
  },
  teal: {
    bg: "#a8ded6",
    bar: "rgba(7, 52, 49, 0.22)",
    barStrong: "rgba(7, 52, 49, 0.78)",
  },
  coral: {
    bg: "#fbc4c4",
    bar: "rgba(118, 28, 28, 0.2)",
    barStrong: "rgba(118, 28, 28, 0.72)",
  },
  lavender: {
    bg: "#c9c8fb",
    bar: "rgba(44, 42, 114, 0.2)",
    barStrong: "rgba(44, 42, 114, 0.75)",
  },
} as const;

export function PastelKpiCard({
  tone,
  icon,
  label,
  value,
  sub,
  onClick,
}: {
  tone: keyof typeof TONE_MAP;
  icon: ReactNode;
  label: string;
  value: string | number;
  sub: string;
  onClick?: () => void;
}) {
  const palette = TONE_MAP[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex w-full flex-col justify-between overflow-hidden rounded-3xl p-5 text-left transition-transform hover:-translate-y-0.5"
      style={{ backgroundColor: palette.bg }}
    >
      <div className="flex items-start justify-between">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/8 text-[#073431]">
          {icon}
        </span>
        <span className="text-xs font-bold tracking-widest text-[#073431]/40">
          •••
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#073431]/70">{label}</div>
          <div className="mt-1 truncate text-2xl font-bold tracking-tight text-[#073431]">
            {value}
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#073431]/65">
            {sub}
          </div>
        </div>

        {/* Mini 3-bar accent graphic */}
        <div className="flex items-end gap-1.5 pb-1 shrink-0" aria-hidden="true">
          <span
            className="w-2.5 rounded-t-md"
            style={{ height: 22, backgroundColor: palette.bar }}
          />
          <span
            className="w-2.5 rounded-t-md"
            style={{ height: 42, backgroundColor: palette.barStrong }}
          />
          <span
            className="w-2.5 rounded-t-md"
            style={{ height: 30, backgroundColor: palette.bar }}
          />
        </div>
      </div>
    </button>
  );
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export function PastelDonutChart({
  title,
  segments,
  totalLabel,
}: {
  title: string;
  segments: DonutSegment[];
  totalLabel: string | number;
}) {
  const total = Math.max(
    1,
    segments.reduce((acc, s) => acc + Math.max(0, s.value), 0)
  );
  const r = 64;
  const circ = 2 * Math.PI * r;
  let offsetAcc = 0;

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#073431]">{title}</h3>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-[10px] text-slate-400">
          •••
        </span>
      </div>

      <div className="relative mx-auto my-4 flex h-44 w-44 items-center justify-center">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="#eef2f1"
            strokeWidth="20"
          />
          {segments.map((seg) => {
            const frac = Math.max(0, seg.value) / total;
            const dash = frac * circ;
            const currentOffset = offsetAcc;
            offsetAcc += dash;
            if (seg.value <= 0) return null;
            return (
              <circle
                key={seg.label}
                cx="80"
                cy="80"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="20"
                strokeDasharray={`${dash} ${circ - dash}`}
                strokeDashoffset={-currentOffset}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-slate-500">Total</span>
          <span className="text-2xl font-bold text-[#073431]">{totalLabel}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px]">
        {segments.map((seg) => {
          const pct = Math.round((Math.max(0, seg.value) / total) * 100);
          return (
            <div key={seg.label} className="flex items-center justify-between rounded-lg bg-[#f4fbf9] px-2.5 py-1.5">
              <span className="flex items-center gap-1.5 truncate text-slate-600">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </span>
              <strong className="ml-1 text-[#073431]">{pct}%</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface BarItem {
  label: string;
  value: number;
  color: string;
}

export function PastelBarChart({
  title,
  items,
}: {
  title: string;
  items: BarItem[];
}) {
  const maxVal = Math.max(1, ...items.map((i) => i.value));
  const peakIdx = items.reduce(
    (best, cur, idx, arr) => (cur.value > (arr[best]?.value ?? -1) ? idx : best),
    0
  );

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#073431]">{title}</h3>
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-[10px] text-slate-400">
          •••
        </span>
      </div>

      <div className="mt-8 flex h-52 items-end justify-between gap-3 px-1">
        {items.map((item, idx) => {
          const pct = Math.max(10, Math.round((item.value / maxVal) * 100));
          const isPeak = idx === peakIdx;
          return (
            <div
              key={item.label}
              className="relative flex flex-1 flex-col items-center justify-end h-full"
            >
              {isPeak && (
                <div className="mb-2 whitespace-nowrap rounded-xl bg-[#073431] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                  {item.value}
                </div>
              )}
              <div className="relative flex w-full max-w-[44px] flex-1 items-end overflow-hidden rounded-full bg-[#edf2f1]">
                <div
                  className="w-full rounded-full transition-all duration-500"
                  style={{
                    height: `${pct}%`,
                    backgroundImage: `repeating-linear-gradient(-45deg, ${item.color}, ${item.color} 5px, rgba(255,255,255,0.45) 5px, rgba(255,255,255,0.45) 8px)`,
                  }}
                />
              </div>
              <span className="mt-2 truncate max-w-full text-[10px] font-medium text-slate-500">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
