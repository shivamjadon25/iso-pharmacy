"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

const TIME_OPTIONS: string[] = [];
for (let h = 0; h < 24; h++) {
  for (const m of [0, 30]) {
    const period = h < 12 ? "AM" : "PM";
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const minStr = m === 0 ? "00" : "30";
    TIME_OPTIONS.push(`${hour12}:${minStr} ${period}`);
  }
}

interface OperatingHoursPickerProps {
  value: string;
  onChange: (summary: string) => void;
}

function buildSummary(
  is24x7: boolean,
  weekdayOpen: string,
  weekdayClose: string,
  sunOpen: boolean,
  sundayStart: string,
  sundayEnd: string
) {
  if (is24x7) return "Open 24 Hours, All Days (Mon-Sun)";
  const weekday = `Mon-Sat: ${weekdayOpen} - ${weekdayClose}`;
  const sun = sunOpen ? `Sun: ${sundayStart} - ${sundayEnd}` : "Sun: Closed";
  return `${weekday}, ${sun}`;
}

export function OperatingHoursPicker({ value, onChange }: OperatingHoursPickerProps) {
  const [is24x7, setIs24x7] = useState(value.toLowerCase().includes("24"));
  const [weekdayOpen, setWeekdayOpen] = useState("9:00 AM");
  const [weekdayClose, setWeekdayClose] = useState("9:00 PM");
  const [sunOpen, setSunOpen] = useState(true);
  const [sundayStart, setSundayStart] = useState("10:00 AM");
  const [sundayEnd, setSundayEnd] = useState("2:00 PM");

  // Keep parent value synced when user changes any selector
  useEffect(() => {
    const next = buildSummary(
      is24x7,
      weekdayOpen,
      weekdayClose,
      sunOpen,
      sundayStart,
      sundayEnd
    );
    if (next !== value) {
      onChange(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [is24x7, weekdayOpen, weekdayClose, sunOpen, sundayStart, sundayEnd]);

  function applyPreset(preset: "24x7" | "mon-sat-9-9" | "all-8-10" | "mon-sat-8-10-closed") {
    if (preset === "24x7") {
      setIs24x7(true);
      return;
    }
    setIs24x7(false);
    if (preset === "mon-sat-9-9") {
      setWeekdayOpen("9:00 AM");
      setWeekdayClose("9:00 PM");
      setSunOpen(true);
      setSundayStart("10:00 AM");
      setSundayEnd("2:00 PM");
    } else if (preset === "all-8-10") {
      setWeekdayOpen("8:00 AM");
      setWeekdayClose("10:00 PM");
      setSunOpen(true);
      setSundayStart("8:00 AM");
      setSundayEnd("10:00 PM");
    } else {
      setWeekdayOpen("8:00 AM");
      setWeekdayClose("10:00 PM");
      setSunOpen(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3.5">
      {/* Quick Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-semibold text-slate-500">Quick select:</span>
        <button
          type="button"
          onClick={() => applyPreset("mon-sat-9-9")}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            !is24x7 && weekdayOpen === "9:00 AM" && weekdayClose === "9:00 PM" && sunOpen
              ? "border-[#073431] bg-[#073431] text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          Mon-Sat 9-9
        </button>
        <button
          type="button"
          onClick={() => applyPreset("all-8-10")}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            !is24x7 && weekdayOpen === "8:00 AM" && weekdayClose === "10:00 PM" && sunOpen && sundayStart === "8:00 AM"
              ? "border-[#073431] bg-[#073431] text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          All Days 8-10
        </button>
        <button
          type="button"
          onClick={() => applyPreset("mon-sat-8-10-closed")}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            !is24x7 && weekdayOpen === "8:00 AM" && weekdayClose === "10:00 PM" && !sunOpen
              ? "border-[#073431] bg-[#073431] text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          Sun Closed
        </button>
        <button
          type="button"
          onClick={() => applyPreset("24x7")}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
            is24x7
              ? "border-[#073431] bg-[#073431] text-white"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          Open 24×7
        </button>
      </div>

      {/* Scrollable Time Selectors */}
      {!is24x7 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Mon-Sat */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
            <div className="text-xs font-semibold text-slate-800">Monday - Saturday</div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <select
                aria-label="Weekday opening time"
                value={weekdayOpen}
                onChange={(e) => setWeekdayOpen(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:border-[#073431] focus:outline-none"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-slate-400">to</span>
              <select
                aria-label="Weekday closing time"
                value={weekdayClose}
                onChange={(e) => setWeekdayClose(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:border-[#073431] focus:outline-none"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sunday */}
          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">Sunday</span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={sunOpen}
                  onChange={(e) => setSunOpen(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#073431]"
                />
                {sunOpen ? "Open" : "Closed"}
              </label>
            </div>
            {sunOpen ? (
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <select
                  aria-label="Sunday opening time"
                  value={sundayStart}
                  onChange={(e) => setSundayStart(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:border-[#073431] focus:outline-none"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-400">to</span>
                <select
                  aria-label="Sunday closing time"
                  value={sundayEnd}
                  onChange={(e) => setSundayEnd(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 focus:border-[#073431] focus:outline-none"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex h-9 items-center rounded-lg bg-slate-50 px-3 text-xs text-slate-500">
                Closed on Sundays
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live Preview */}
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3 py-2 text-xs text-[#073431]">
        <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
        <span className="font-medium">{value || buildSummary(is24x7, weekdayOpen, weekdayClose, sunOpen, sundayStart, sundayEnd)}</span>
      </div>
    </div>
  );
}
