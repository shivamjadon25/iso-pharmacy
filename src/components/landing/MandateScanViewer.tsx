"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Download,
  Expand,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  ClipboardList,
  QrCode,
  Building2,
} from "lucide-react";
import { usePlatformLang } from "@/components/landing/PlatformLangContext";

const PAGES = [
  { src: "/mandate/page-1.jpg", labelEn: "Page 1 of 3", labelHi: "पेज 1 / 3", shortEn: "Page 1", shortHi: "पेज 1", alt: "UPFSDA Order 838 Page 1" },
  { src: "/mandate/page-2.jpg", labelEn: "Page 2 of 3", labelHi: "पेज 2 / 3", shortEn: "Page 2", shortHi: "पेज 2", alt: "UPFSDA Order 838 Page 2" },
  { src: "/mandate/page-3.jpg", labelEn: "Page 3 of 3", labelHi: "पेज 3 / 3", shortEn: "Page 3", shortHi: "पेज 3", alt: "UPFSDA Order 838 Page 3" },
];

const MANDATORY_ITEMS = [
  {
    icon: ShieldCheck,
    titleEn: "Drug Licence & Address",
    titleHi: "ड्रग लाइसेंस व पता",
    descEn: "Pharmacy name, licence number, holder & premises",
    descHi: "फार्मेसी का नाम, लाइसेंस नंबर, धारक व दुकान का पता",
  },
  {
    icon: UserCheck,
    titleEn: "Pharmacist Details & Photo",
    titleHi: "फार्मासिस्ट विवरण व फोटो",
    descEn: "Registered pharmacist name, reg. no. & photograph",
    descHi: "पंजीकृत फार्मासिस्ट का नाम, रजि. नंबर व फोटो",
  },
  {
    icon: ClipboardList,
    titleEn: "Weekly Stock List",
    titleHi: "साप्ताहिक स्टॉक सूची",
    descEn: "Medicine availability updated on a regular schedule",
    descHi: "उपलब्ध दवाइयों की सूची नियमित रूप से अपडेट करें",
  },
  {
    icon: QrCode,
    titleEn: "Website URL & Counter QR",
    titleHi: "वेबसाइट URL व काउंटर QR",
    descEn: "Displayed prominently for customers to scan",
    descHi: "ग्राहकों के स्कैन करने के लिए काउंटर पर स्पष्ट प्रदर्शन",
  },
  {
    icon: Building2,
    titleEn: "Hospital Pharmacies (PTR & PTC)",
    titleHi: "अस्पताल फार्मेसी (PTR व PTC)",
    descEn: "Purchase rate & patient price table for in-patients",
    descHi: "मरीजों के लिए खरीद दर (PTR) व बिक्री मूल्य (PTC) तालिका",
  },
];

export function MandateScanViewer({ compact = false }: { compact?: boolean }) {
  const { lang, t } = usePlatformLang();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const activePage = activeIdx !== null ? PAGES[activeIdx] : null;

  return (
    <>
      {compact ? (
        <div className="iso-mandate-spotlight mx-auto max-w-4xl">
          <div className="relative z-10 overflow-hidden rounded-[23px] bg-white text-left">
          {/* Sleek Header Banner */}
          <div className="relative overflow-hidden flex flex-col gap-3.5 bg-[#073431] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-4.5">
            <span aria-hidden="true" className="iso-mandate-shimmer" />
            <div className="relative z-10 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcf5b0] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#073431]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-700 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#073431]" />
                  </span>
                  {t("UPFSDA Mandate · 01 Oct 2026", "यूपी एफएसडीए आदेश · 01 अक्टूबर 2026")}
                </span>
                <span className="text-[11px] font-medium text-emerald-200/85">
                  {t("Order No. 838", "आदेश संख्या 838")}
                </span>
              </div>
              <p className="text-sm font-semibold leading-snug text-white sm:text-[15px]">
                {t(
                  "Public website, weekly stock & counter QR are now required for Uttar Pradesh pharmacies",
                  "उत्तर प्रदेश के सभी मेडिकल स्टोर के लिए वेबसाइट, साप्ताहिक स्टॉक व काउंटर QR अब अनिवार्य"
                )}
              </p>
            </div>

            <a
              href="/mandate/upfsda-order-838.pdf"
              download="UPFSDA-Order-838-01-10-2026.pdf"
              className="iso-btn-glow relative z-10 inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#073431] transition-colors hover:bg-[#dcf5b0]"
            >
              <Download className="h-3.5 w-3.5" /> {t("Order 838 PDF", "आदेश 838 PDF")}
            </a>
          </div>

          {/* Spacious 2-Column Body */}
          <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1.05fr_1fr] md:items-center md:gap-8">
            {/* Left: Clear Mandatory List */}
            <div>
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">
                  {t("What's Mandatory", "क्या-क्या अनिवार्य है")}
                </span>
                <Link
                  href="/mandate"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#073431] hover:text-emerald-700 transition-colors"
                >
                  {t("Full Summary", "पूरा विवरण")} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <ul className="space-y-3">
                {MANDATORY_ITEMS.map(({ icon: Icon, titleEn, titleHi, descEn, descHi }) => (
                  <li key={titleEn} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e9f7f3] text-[#073431]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 leading-snug">
                      <div className="text-[13px] font-semibold text-[#073431]">
                        {lang === "hi" ? titleHi : titleEn}
                      </div>
                      <div className="text-xs text-slate-500">
                        {lang === "hi" ? descHi : descEn}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Official 3-Page Scanned Copy */}
            <div className="rounded-2xl border border-slate-200/80 bg-[#f6fbf9] p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#073431]">
                  <FileText className="h-3.5 w-3.5 text-emerald-700" />
                  {t("Official Scanned Copy", "आधिकारिक स्कैन कॉपी")}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {t("3 Pages", "3 पेज")}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {PAGES.map((page, idx) => (
                  <button
                    key={page.src}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#073431]/50 hover:shadow-md"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-slate-50">
                      <img
                        src={page.src}
                        alt={page.alt}
                        loading="eager"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#073431]/80 text-white backdrop-blur-xs">
                        <Expand className="h-2.5 w-2.5" />
                      </span>
                    </div>
                    <div className="pt-1.5 pb-0.5 text-center text-[10px] font-semibold text-[#073431]">
                      {lang === "hi" ? page.shortHi : page.shortEn}
                    </div>
                  </button>
                ))}
              </div>

              <p className="mt-3 text-center text-[11px] text-slate-500">
                {t("Tap any page to open full-screen and zoom", "बड़ा करके पढ़ने के लिए किसी भी पेज पर टैप करें")}
              </p>
            </div>
          </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
                <FileText className="h-3.5 w-3.5" /> {t("Official Scanned Copy", "आधिकारिक स्कैन कॉपी")}
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#073431] sm:text-3xl">
                {t("UPFSDA Order No. 838 (Dated 01/10/2026)", "यूपी एफएसडीए आदेश संख्या 838 (दिनांक 01/10/2026)")}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                {t(
                  "Click any page below to view full-screen and read the exact scanned directive issued by the Office of the Commissioner, Food Safety & Drug Administration, Uttar Pradesh, Lucknow.",
                  "कार्यालय आयुक्त, खाद्य सुरक्षा एवं औषधि प्रशासन, उत्तर प्रदेश, लखनऊ द्वारा जारी मूल आदेश को फुल-स्क्रीन में पढ़ने के लिए किसी भी पेज पर क्लिक करें।"
                )}
              </p>
            </div>

            <a
              href="/mandate/upfsda-order-838.pdf"
              download="UPFSDA-Order-838-01-10-2026.pdf"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#073431] px-5 text-xs font-semibold text-white shadow-sm hover:bg-[#0b4541] transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> {t("Order 838 PDF", "आदेश 838 PDF")}
            </a>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PAGES.map((page, idx) => (
              <button
                key={page.src}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#073431]/40 hover:shadow-lg"
              >
                <div className="relative overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                  <img
                    src={page.src}
                    alt={page.alt}
                    loading="lazy"
                    className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#073431]/85 px-2.5 py-1 text-[10px] font-semibold text-white opacity-95 backdrop-blur-xs">
                    <Expand className="h-3 w-3" /> {t("Zoom", "ज़ूम")}
                  </span>
                </div>
                <div className="flex items-center justify-between px-1.5 pt-2.5 pb-1 text-xs">
                  <span className="font-bold text-[#073431]">
                    {lang === "hi" ? page.labelHi : page.labelEn}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {t("Tap to read clearly", "साफ पढ़ने के लिए टैप करें")}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activeIdx !== null && activePage && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIdx(null)}
        >
          <div
            className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="text-xs font-bold text-[#073431] sm:text-sm">
                {t("UPFSDA Order No. 838 (01/10/2026)", "यूपी एफएसडीए आदेश 838 (01/10/2026)")} · {lang === "hi" ? activePage.labelHi : activePage.labelEn}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="/mandate/upfsda-order-838.pdf"
                  download="UPFSDA-Order-838-01-10-2026.pdf"
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </a>
                <button
                  type="button"
                  onClick={() => setActiveIdx(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
                  aria-label="Close viewer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-3 sm:p-5">
              <img
                src={activePage.src}
                alt={activePage.alt}
                className="mx-auto max-w-full rounded-lg bg-white shadow-md"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5">
              <button
                type="button"
                disabled={activeIdx <= 0}
                onClick={() => setActiveIdx((i) => (i !== null && i > 0 ? i - 1 : 0))}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> {t("Previous", "पिछला")}
              </button>
              <span className="text-xs font-medium text-slate-500">
                {activeIdx + 1} / {PAGES.length}
              </span>
              <button
                type="button"
                disabled={activeIdx >= PAGES.length - 1}
                onClick={() =>
                  setActiveIdx((i) =>
                    i !== null && i < PAGES.length - 1 ? i + 1 : PAGES.length - 1
                  )
                }
                className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                {t("Next", "अगला")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
