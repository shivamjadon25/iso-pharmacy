"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";

const MANDATE_ITEMS = [
  "UPFSDA MANDATE (Date: 01/10/2026 | Letter No. FSDA/2026-27/838)",
  "Every retail & hospital pharmacy in UP must maintain a Public Website",
  "Display Licence details, Pharmacist name, Reg. No. & Photo + Weekly Stock",
  "Hospital Pharmacies must disclose PTR (Price to Retail) & PTC (Price to Consumer)",
  "Counter display of Website URL & scannable QR code is mandatory",
  "Under Drug & Cosmetic Act 1940 Sec. 18(B), 22(1)(cca), 22(1)(d) & DPCO-2013 Para 25",
];

export function MandateTicker() {
  return (
    <div className="relative z-50 border-b border-amber-500/30 bg-[#073431] text-white">
      <div className="flex items-center">
        {/* Static Date Badge */}
        <Link
          href="/mandate"
          className="relative z-10 flex shrink-0 items-center gap-1.5 bg-amber-400 px-2.5 py-2 text-[10px] font-bold tracking-wide text-[#073431] hover:bg-amber-300 sm:px-4 sm:text-[11px]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap sm:hidden">UP · 01/10/26</span>
          <span className="hidden whitespace-nowrap sm:inline">UP Mandate · 01/10/2026</span>
        </Link>

        {/* Scrollable Marquee */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="iso-marquee py-2 text-xs font-medium text-emerald-50">
            {[...MANDATE_ITEMS, ...MANDATE_ITEMS].map((item, idx) => (
              <Link
                key={idx}
                href="/mandate"
                className="mx-6 inline-flex items-center gap-2 whitespace-nowrap hover:text-amber-300 transition-colors"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                <span>{item}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Right Action */}
        <Link
          href="/mandate"
          className="hidden shrink-0 items-center gap-1 border-l border-white/15 bg-[#052927] px-3.5 py-2 text-[11px] font-semibold text-amber-300 hover:text-white sm:inline-flex"
        >
          Read Order <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
