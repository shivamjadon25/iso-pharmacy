"use client";

import type { TemplateDefinition } from "@/lib/constants";
import { Check } from "lucide-react";

/**
 * Miniature browser-frame previews for all 12 distinct modern pharmacy templates.
 */
export function TemplateThumbnail({
  template,
  selected = false,
  onClick,
}: {
  template: TemplateDefinition;
  selected?: boolean;
  onClick?: () => void;
}) {
  const p = template.defaultPrimaryColor;
  const s = template.defaultSecondaryColor;
  const style = template.layoutStyle;

  const isDarkHeader =
    style === "dark-institutional" || style === "curex-editorial";
  const isSharp = style === "swiss-minimal" || style === "indigo-sharp";
  const isSerif = style === "curex-editorial";
  const isAiry = style === "airy-sky" || style === "cyan-wing";

  const canvasBg = isAiry ? "#f0f9ff" : "#ffffff";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative w-full overflow-hidden rounded-xl border-2 text-left transition-all ${
        selected
          ? "border-slate-900 bg-white shadow-md ring-2 ring-slate-900/15"
          : "border-slate-200 bg-white hover:border-slate-400 hover:shadow-sm"
      }`}
    >
      {selected && (
        <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
          <Check className="h-3 w-3" /> Selected
        </span>
      )}

      <div
        className="h-36 w-full overflow-hidden border-b border-slate-200/80"
        style={{ backgroundColor: canvasBg }}
      >
        {/* Mini Header */}
        <div
          className="flex h-6 items-center justify-between px-2.5 border-b"
          style={{
            backgroundColor:
              style === "curex-editorial"
                ? p
                : isDarkHeader
                ? "#0f172a"
                : "#ffffff",
            borderColor: isDarkHeader ? "rgba(255,255,255,0.1)" : "#e2e8f0",
          }}
        >
          <div className="flex items-center gap-1">
            <span
              className={`h-2.5 w-2.5 ${isSharp ? "rounded-[2px]" : "rounded-full"}`}
              style={{
                backgroundColor:
                  style === "curex-editorial"
                    ? "#f4dec0"
                    : isDarkHeader
                    ? "#38bdf8"
                    : p,
              }}
            />
            <span
              className="h-1.5 w-9 rounded-full"
              style={{ backgroundColor: isDarkHeader ? "#e2e8f0" : "#334155" }}
            />
          </div>
          {style === "mediheal-emerald" ? (
            <div className="h-3 w-16 rounded-full bg-slate-100 border border-slate-200" />
          ) : (
            <div className="flex items-center gap-1">
              <span className="h-1 w-3 rounded-full bg-slate-300" />
              <span
                className={`h-2.5 w-5 ${isSharp ? "rounded-[2px]" : "rounded-full"}`}
                style={{
                  backgroundColor:
                    style === "curex-editorial" ? "#f4dec0" : p,
                }}
              />
            </div>
          )}
        </div>

        {/* FLAGSHIP 1: MediHeal Emerald (Ref #1) */}
        {style === "mediheal-emerald" && (
          <div
            className="relative h-18 overflow-hidden p-2.5 grid grid-cols-12 gap-1.5"
            style={{ background: `linear-gradient(125deg, ${p}, ${s})` }}
          >
            <div className="col-span-7 flex flex-col justify-center gap-1 z-10">
              <div className="h-2 w-20 rounded-full bg-white" />
              <div className="h-1.5 w-16 rounded-full bg-white/80" />
              <div className="mt-1 flex gap-1">
                <span className="h-3 w-11 rounded-full bg-[#d9f15a]" />
                <span className="h-3 w-9 rounded-full border border-white/50" />
              </div>
            </div>
            <div className="col-span-5 flex items-end justify-end z-10">
              <div className="w-full rounded-lg bg-white p-1.5 shadow-sm">
                <div className="h-4 rounded bg-emerald-50" />
                <div className="mt-1 h-1 w-9 rounded-full bg-slate-700" />
              </div>
            </div>
          </div>
        )}

        {/* FLAGSHIP 2: Curex Editorial (Ref #2) */}
        {style === "curex-editorial" && (
          <div
            className="relative h-18 overflow-hidden p-2.5 grid grid-cols-12 gap-1.5"
            style={{ backgroundColor: p }}
          >
            <div className="col-span-7 flex flex-col justify-center gap-1 z-10">
              <div className="text-[7px] font-serif text-white leading-tight">
                Healthcare
                <br />
                Reliably
              </div>
              <span className="mt-1 h-3 w-14 rounded-full bg-[#f4dec0]" />
            </div>
            <div className="col-span-5 flex items-center justify-end z-10">
              <div className="w-full rounded-lg bg-white p-1.5 shadow">
                <div className="h-4 rounded bg-stone-100" />
                <div className="mt-1 h-1 w-8 rounded-full bg-slate-700" />
                <div className="mt-0.5 h-1.5 w-6 rounded bg-[#2a4d45]" />
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-2 left-2 font-serif text-[20px] font-bold leading-none text-white/15">
              Care
            </div>
          </div>
        )}

        {/* FLAGSHIP 3: HealKart Bento (Ref #3) */}
        {style === "healkart-bento" && (
          <div className="h-18 p-2 bg-white">
            <div
              className="h-full rounded-lg p-2 grid grid-cols-12 gap-1.5 text-white"
              style={{ background: `linear-gradient(120deg, ${p}, ${s})` }}
            >
              <div className="col-span-7 flex flex-col justify-center gap-1">
                <div className="h-2 w-18 rounded-full bg-white" />
                <div className="h-1 w-14 rounded-full bg-white/75" />
                <span className="mt-0.5 h-2.5 w-10 rounded-full bg-[#2dd4bf]" />
              </div>
              <div className="col-span-5 rounded-md bg-white/15 border border-white/25 p-1 flex flex-col justify-center gap-1">
                <div className="h-1.5 w-8 rounded-full bg-white" />
                <div className="h-1 w-6 rounded-full bg-white/70" />
              </div>
            </div>
          </div>
        )}

        {/* Apex MedCenter (Hospital Ref) */}
        {style === "apex-medcenter" && (
          <div className="h-18 p-2 bg-white">
            <div
              className="h-full rounded-lg p-2 flex items-center justify-between text-white"
              style={{ background: `linear-gradient(120deg, ${p}, #134e4a)` }}
            >
              <div className="space-y-1">
                <div className="h-1.5 w-10 rounded-full bg-teal-200/80" />
                <div className="h-2 w-20 rounded-full bg-white" />
                <span className="inline-block h-2.5 w-12 rounded-full bg-[#fef08a]" />
              </div>
              <div className="h-8 w-8 rounded-lg bg-white/15 border border-white/25" />
            </div>
          </div>
        )}

        {style === "split-emerald" && (
          <div
            className="grid h-18 grid-cols-12 gap-2 p-2.5"
            style={{ background: `linear-gradient(120deg, ${p}, ${s})` }}
          >
            <div className="col-span-7 flex flex-col justify-center gap-1.5">
              <div className="h-2 w-20 rounded-full bg-white" />
              <div className="h-1.5 w-24 rounded-full bg-white/70" />
              <div className="mt-1 h-3 w-12 rounded bg-white" />
            </div>
            <div className="col-span-5 rounded-md bg-white/15 border border-white/25 p-1.5 flex flex-col justify-end gap-1">
              <div className="h-1.5 w-10 rounded-full bg-white/80" />
              <div className="h-1 w-8 rounded-full bg-white/50" />
            </div>
          </div>
        )}

        {style === "quick-local" && (
          <div className="h-18 p-2.5 bg-white border-b border-slate-100">
            <div className="h-2 w-24 rounded-full bg-slate-900" />
            <div className="mt-1 h-1.5 w-28 rounded-full bg-slate-400" />
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <div className="h-6 rounded-md p-1" style={{ backgroundColor: `${p}18` }}>
                <div className="h-1 w-6 rounded-full" style={{ backgroundColor: p }} />
              </div>
              <div className="h-6 rounded-md p-1" style={{ backgroundColor: `${p}18` }}>
                <div className="h-1 w-6 rounded-full" style={{ backgroundColor: p }} />
              </div>
              <div className="h-6 rounded-md p-1 bg-slate-100">
                <div className="h-1 w-6 rounded-full bg-slate-500" />
              </div>
            </div>
          </div>
        )}

        {style === "swiss-minimal" && (
          <div className="h-18 p-2.5 bg-white border-b-2 border-slate-900 flex flex-col justify-center gap-1.5">
            <div className="text-[7px] font-bold uppercase tracking-widest text-slate-500">
              PHARMACY
            </div>
            <div className="h-2.5 w-32 bg-slate-900" />
            <div className="flex gap-1.5">
              <div className="h-3 w-12 bg-slate-900" />
              <div className="h-3 w-12 border border-slate-900" />
            </div>
          </div>
        )}

        {style === "clinical-blue" && (
          <div
            className="h-18 p-2.5 flex flex-col justify-center gap-1.5 border-l-4"
            style={{ borderColor: p, backgroundColor: "#eff6ff" }}
          >
            <div className="h-1.5 w-12 rounded-full" style={{ backgroundColor: p }} />
            <div className="h-2 w-28 rounded-sm bg-slate-900" />
            <div className="flex gap-1.5 mt-0.5">
              <div className="h-3 w-12 rounded-sm" style={{ backgroundColor: p }} />
              <div className="h-3 w-12 rounded-sm bg-white border border-blue-200" />
            </div>
          </div>
        )}

        {style === "dark-institutional" && (
          <div className="h-18 bg-slate-900 p-2.5 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="h-2 w-28 rounded-sm bg-white" />
              <div className="h-1 w-20 rounded-full bg-slate-400" />
            </div>
            <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-700">
              <div className="h-2.5 rounded-sm bg-slate-800" />
              <div className="h-2.5 rounded-sm bg-slate-800" />
              <div className="h-2.5 rounded-sm bg-sky-500/80" />
            </div>
          </div>
        )}

        {style === "airy-sky" && (
          <div className="h-18 p-2.5 bg-gradient-to-r from-sky-50 via-white to-sky-100/70 flex flex-col justify-center items-center gap-1.5">
            <div className="h-2 w-24 rounded-full bg-slate-900" />
            <div className="h-4 w-3/4 rounded-full bg-white border border-sky-200 shadow-xs flex items-center px-2">
              <div className="h-1 w-14 rounded-full bg-slate-300" />
            </div>
          </div>
        )}

        {style === "indigo-sharp" && (
          <div
            className="h-18 p-2.5 text-white grid grid-cols-12 gap-2"
            style={{ backgroundColor: p }}
          >
            <div className="col-span-8 flex flex-col justify-center gap-1">
              <div className="h-2 w-24 bg-white" />
              <div className="h-1 w-20 bg-indigo-200" />
            </div>
            <div className="col-span-4 bg-white/10 border-l-2 border-indigo-300 p-1.5 flex flex-col justify-center gap-1">
              <div className="h-1 w-6 bg-white" />
              <div className="h-1 w-8 bg-indigo-200" />
            </div>
          </div>
        )}

        {style === "cyan-wing" && (
          <div className="h-18 p-2.5 bg-gradient-to-br from-cyan-50 to-white flex flex-col justify-center gap-1.5">
            <div className="h-2 w-12 rounded-full" style={{ backgroundColor: `${p}22` }} />
            <div className="h-2 w-28 rounded-full bg-slate-900" />
            <div className="h-3 w-14 rounded-full" style={{ backgroundColor: p }} />
          </div>
        )}

        {/* Mini Pastel Bento Strip (for HealKart / MediHeal / Apex) OR Mini Catalogue Cards */}
        {style === "healkart-bento" || style === "apex-medcenter" ? (
          <div className="grid grid-cols-5 gap-1 p-2">
            <div className="h-8 rounded bg-sky-100" />
            <div className="h-8 rounded bg-emerald-100" />
            <div className="h-8 rounded bg-amber-100" />
            <div className="h-8 rounded bg-violet-100" />
            <div className="h-8 rounded bg-rose-100" />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5 p-2">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className={`border p-1.5 ${
                  isSharp ? "rounded-[2px] border-slate-300" : "rounded-md border-slate-200/80"
                }`}
                style={{ backgroundColor: "#ffffff" }}
              >
                <div className="h-1.5 w-10 rounded-full bg-slate-700" />
                <div className="mt-1 h-1 w-7 rounded-full bg-slate-300" />
                <div className="mt-1.5 flex items-center justify-between">
                  <span
                    className={`h-1.5 w-5 ${isSharp ? "rounded-[1px]" : "rounded-full"}`}
                    style={{ backgroundColor: `${p}30` }}
                  />
                  <span className="h-1.5 w-3 rounded-full bg-slate-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Card Metadata */}
      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <div
            className="text-xs font-semibold text-slate-900 truncate"
            style={{ fontFamily: isSerif ? "Georgia, serif" : undefined }}
          >
            {template.name}
          </div>
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-600">
            {template.category}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
          <span
            className="h-2.5 w-2.5 rounded-full border border-black/10"
            style={{ backgroundColor: p }}
          />
          <span>{template.previewBadge}</span>
        </div>
      </div>
    </button>
  );
}
