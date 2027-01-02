"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";
import { usePlatformLang } from "@/components/landing/PlatformLangContext";

const MANDATE_ITEMS_EN = [
  "UPFSDA MANDATE (Date: 01/10/2026 | Letter No. FSDA/2026-27/838)",
  "Every retail & hospital pharmacy in UP must maintain a Public Website",
  "Display Licence details, Pharmacist name, Reg. No. & Photo + Weekly Stock",
  "Hospital Pharmacies must disclose PTR (Price to Retail) & PTC (Price to Consumer)",
  "Counter display of Website URL & scannable QR code is mandatory",
  "Under Drug & Cosmetic Act 1940 Sec. 18(B), 22(1)(cca), 22(1)(d) & DPCO-2013 Para 25",
];

const MANDATE_ITEMS_HI = [
  "यूपी एफएसडीए आदेश (दिनांक: 01/10/2026 | पत्र संख्या FSDA/2026-27/838)",
  "यूपी के हर रिटेल व हॉस्पिटल मेडिकल स्टोर की पब्लिक वेबसाइट अनिवार्य",
  "लाइसेंस विवरण, फार्मासिस्ट का नाम, रजिस्ट्रेशन नं. व फोटो + साप्ताहिक स्टॉक दिखाएँ",
  "अस्पताल परिसर की फार्मेसी के लिए PTR (खरीद दर) व PTC (मरीज मूल्य) सूची अनिवार्य",
  "काउंटर पर वेबसाइट URL और स्कैन होने वाला QR कोड लगाना अनिवार्य",
  "औषधि एवं प्रसाधन सामग्री अधिनियम 1940 धारा 18(B), 22(1)(cca), 22(1)(d) व DPCO-2013 पैरा 25 के अंतर्गत",
];

export function MandateTicker() {
  const { lang, t } = usePlatformLang();
  const items = lang === "hi" ? MANDATE_ITEMS_HI : MANDATE_ITEMS_EN;

  return (
    <div className="relative z-50 border-b border-amber-500/30 bg-[#073431] text-white">
      <div className="flex items-center">
        {/* Static Date Badge */}
        <Link
          href="/#mandate-order"
          className="relative z-10 flex shrink-0 items-center gap-1.5 bg-amber-400 px-2.5 py-2 text-[10px] font-bold tracking-wide text-[#073431] hover:bg-amber-300 sm:px-4 sm:text-[11px]"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap sm:hidden">{t("UP · 01/10/26", "यूपी · 01/10/26")}</span>
          <span className="hidden whitespace-nowrap sm:inline">
            {t("UP Mandate · 01/10/2026", "यूपी आदेश · 01/10/2026")}
          </span>
        </Link>

        {/* Scrollable Marquee */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="iso-marquee py-2 text-xs font-medium text-emerald-50">
            {[...items, ...items].map((item, idx) => (
              <Link
                key={idx}
                href="/#mandate-order"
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
          href="/#mandate-order"
          className="hidden shrink-0 items-center gap-1 border-l border-white/15 bg-[#052927] px-3.5 py-2 text-[11px] font-semibold text-amber-300 hover:text-white sm:inline-flex"
        >
          {t("Read Order", "आदेश देखें")} <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
