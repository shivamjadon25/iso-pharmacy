"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText, CheckCircle2, QrCode, Building2, Store } from "lucide-react";
import { MandateScanViewer } from "@/components/landing/MandateScanViewer";
import { LanguageSwitcher, usePlatformLang } from "@/components/landing/PlatformLangContext";
import { ThemeSwitcher } from "@/components/landing/ThemeContext";

export default function MandatePage() {
  const { t } = usePlatformLang();

  return (
    <div className="min-h-screen bg-[#f4fbf9] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="/brand/isopharmacy-logo.jpg"
              alt="IsoPharmacy"
              className="h-7 sm:h-9 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher />
            <Link
              href="/register"
              className="inline-flex h-8 sm:h-9 items-center gap-1 rounded-full bg-[#073431] px-3 sm:px-4 text-[11px] sm:text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
            >
              <span className="sm:hidden">{t("Register", "रजिस्टर")}</span>
              <span className="hidden sm:inline">{t("Register With Us", "रजिस्टर करें")}</span>
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#073431]"
        >
          <ArrowLeft className="h-4 w-4" /> {t("Back to Home", "होम पेज पर वापस जाएँ")}
        </Link>

        {/* Official Order Summary Header */}
        <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                <FileText className="h-3.5 w-3.5" /> {t("Official Directive Summary", "आधिकारिक आदेश सारांश")}
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#073431] sm:text-3xl">
                {t(
                  "UPFSDA Order on Mandatory Pharmacy Websites & QR Disclosure",
                  "यूपी एफएसडीए आदेश: फार्मेसी वेबसाइट व QR कोड अनिवार्य"
                )}
              </h1>
              <p className="text-sm text-slate-600">
                कार्यालय आयुक्त, खाद्य सुरक्षा एवं औषधि प्रशासन, उ0प्र0, लखनऊ (Office of the Commissioner, Food Safety &amp; Drug Administration, UP, Lucknow)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs space-y-1 shrink-0">
              <div><span className="text-slate-500">{t("Letter No.:", "पत्र संख्या:")}</span> <strong>एफ0एस0डी0ए0/आ0कै0/2026-27/838</strong></div>
              <div><span className="text-slate-500">{t("Order Date:", "आदेश दिनांक:")}</span> <strong>01/10/2026</strong></div>
              <div><span className="text-slate-500">{t("Issued By:", "जारीकर्ता:")}</span> <strong>{t("Dr. Roshan Jacob, Commissioner", "डॉ. रोशन जैकब, आयुक्त")}</strong></div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            {t(
              "Citing DPCO-2013 Para 25, Supreme Court reference W.P(C) No. 717/2026 (Sanjay Kulshreshtha vs Union of India & Others), and powers under Drugs and Cosmetics Act 1940 Sections 18(B), 22(1)(cca), and 22(1)(d), UPFSDA has directed all licensed pharmacies in Uttar Pradesh to self-disclose key details publicly.",
              "DPCO-2013 पैरा 25, सर्वोच्च न्यायालय संदर्भ W.P(C) No. 717/2026 (संजय कुलश्रेष्ठ बनाम भारत संघ व अन्य) तथा औषधि एवं प्रसाधन सामग्री अधिनियम 1940 की धाराओं 18(B), 22(1)(cca) और 22(1)(d) के अंतर्गत यूपी एफएसडीए ने सभी लाइसेंसधारी फार्मेसियों को आवश्यक जानकारी सार्वजनिक करने का निर्देश दिया है।"
            )}
          </p>

          {/* 4 Directives */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-[#f8fbfa] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#073431]">
                <Store className="h-4 w-4 text-emerald-700" />
                {t("1. Retail Pharmacy Public Website", "1. रिटेल फार्मेसी पब्लिक वेबसाइट")}
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t(
                    "Licence details: pharmacy name, licence number, holder name & premises address.",
                    "लाइसेंस विवरण: फार्मेसी का नाम, लाइसेंस नंबर, धारक का नाम व दुकान का पता।"
                  )}
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t(
                    "Appointed pharmacist details: name, registration number & photograph.",
                    "नियुक्त फार्मासिस्ट विवरण: नाम, रजिस्ट्रेशन नंबर व फोटो।"
                  )}
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t("Weekly stock details (साप्ताहिक स्टॉक विवरण).", "साप्ताहिक स्टॉक विवरण नियमित रूप से दिखाना।")}
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#f8fbfa] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#073431]">
                <QrCode className="h-4 w-4 text-emerald-700" />
                {t("2 & 4. Regular Updates & Counter QR", "2 व 4. नियमित अपडेट व काउंटर QR")}
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t(
                    "Published information must be updated regularly.",
                    "प्रकाशित जानकारी नियमित रूप से अपडेट होनी चाहिए।"
                  )}
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t(
                    "Pharmacy Website URL must be displayed prominently at the counter.",
                    "दुकान के काउंटर पर वेबसाइट का पता (URL) स्पष्ट रूप से लिखा होना चाहिए।"
                  )}
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t("Accessible to customers via App / QR code.", "ग्राहकों के लिए ऐप / QR कोड से देखने की सुविधा।")}
                </li>
              </ul>
            </div>
          </div>

          {/* 3. Hospital Pharmacy Price Table */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#073431]">
              <Building2 className="h-4 w-4 text-blue-700" />
              {t(
                "3. Hospital & In-Patient Pharmacy Price Disclosure Format",
                "3. अस्पताल परिसर फार्मेसी के लिए मूल्य तालिका प्रारूप"
              )}
            </div>
            <p className="text-xs text-slate-600">
              {t(
                "Pharmacies operating inside hospital premises or for in-patients (where patients have no practical alternative) must publish their price list in the following format:",
                "अस्पताल परिसर में संचालित फार्मेसियों (जहाँ मरीजों के पास अन्य विकल्प नहीं होता) को अपनी मूल्य सूची नीचे दिए गए प्रारूप में प्रकाशित करनी होगी:"
              )}
            </p>
            <div className="overflow-x-auto rounded-xl border border-blue-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-blue-50 text-[#073431]">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">{t("Manufacturer name", "निर्माता का नाम")}</th>
                    <th className="px-3 py-2.5 font-bold">{t("Brand name", "ब्रांड नाम")}</th>
                    <th className="px-3 py-2.5 font-bold">{t("Generic Drug Name", "जेनेरिक दवा का नाम")}</th>
                    <th className="px-3 py-2.5 font-bold">PTR (Price to Retail / Hospital)</th>
                    <th className="px-3 py-2.5 font-bold">PTC (Price to Consumer)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-500">
                  <tr>
                    <td className="px-3 py-2">Example Pharma</td>
                    <td className="px-3 py-2">Brand Tab</td>
                    <td className="px-3 py-2">Generic Salt</td>
                    <td className="px-3 py-2">{t("Hospital purchase rate", "अस्पताल खरीद दर")}</td>
                    <td className="px-3 py-2">{t("Patient selling price", "मरीज बिक्री मूल्य")}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="text-[11px] text-slate-600 space-y-0.5">
              <div><strong>a. PTR (Price to Retail):</strong> {t("Purchase rate at which the hospital pharmacy buys from the manufacturer/marketer.", "वह खरीद दर जिस पर अस्पताल फार्मेसी निर्माता/मार्केटर से दवा खरीदती है।")}</div>
              <div><strong>b. PTC (Price to Consumer):</strong> {t("Selling price charged to the patient by the hospital pharmacy.", "वह बिक्री मूल्य जो अस्पताल फार्मेसी मरीज से लेती है।")}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <strong>{t("Note:", "नोट:")}</strong>{" "}
            {t(
              "As stated in the order, this is a public interest self-disclosure directive and not a price-control order. IsoPharmacy helps pharmacies publish their website, stock snapshots, hospital disclosure tables, and counter QR codes quickly. Platform verification is not government approval or certification; each pharmacy remains responsible for accurate disclosures under applicable law.",
              "आदेश के अनुसार यह जनहित में स्व-प्रकटीकरण (self-disclosure) निर्देश है, न कि मूल्य नियंत्रण आदेश। IsoPharmacy आपकी वेबसाइट, स्टॉक सूची, अस्पताल तालिका और काउंटर QR बनाने में मदद करता है। प्लेटफॉर्म सत्यापन सरकारी प्रमाण-पत्र नहीं है; सही जानकारी की जिम्मेदारी फार्मेसी की स्वयं होगी।"
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-slate-500">
              {t(
                "Need your pharmacy website ready under the UPFSDA directive?",
                "क्या आप यूपी एफएसडीए आदेश के अनुसार अपनी वेबसाइट बनवाना चाहते हैं?"
              )}
            </p>
            <Link
              href="/register"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#073431] px-6 text-sm font-semibold text-white hover:opacity-90"
            >
              {t("Get Your Pharmacy Website · Register With Us", "अपनी वेबसाइट बनवाएँ · रजिस्टर करें")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Exact Scanned Copy */}
        <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-8">
          <MandateScanViewer />
        </section>
      </main>
    </div>
  );
}
