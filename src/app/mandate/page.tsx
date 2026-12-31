import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText, CheckCircle2, QrCode, Building2, Store } from "lucide-react";
import { MandateTicker } from "@/components/landing/MandateTicker";

export default function MandatePage() {
  return (
    <div className="min-h-screen bg-[#f4fbf9] text-slate-900">
      <MandateTicker />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/brand/isopharmacy-logo.jpg"
              alt="IsoPharmacy"
              className="h-9 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <Link
            href="/register"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90"
          >
            Register With Us <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#073431]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        {/* Official Order Summary Header */}
        <section className="rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                <FileText className="h-3.5 w-3.5" /> Official Directive Summary
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[#073431] sm:text-3xl">
                UPFSDA Order on Mandatory Pharmacy Websites &amp; QR Disclosure
              </h1>
              <p className="text-sm text-slate-600">
                कार्यालय आयुक्त, खाद्य सुरक्षा एवं औषधि प्रशासन, उ0प्र0, लखनऊ (Office of the Commissioner, Food Safety &amp; Drug Administration, UP, Lucknow)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs space-y-1 shrink-0">
              <div><span className="text-slate-500">Letter No.:</span> <strong>एफ0एस0डी0ए0/आ0कै0/2026-27/838</strong></div>
              <div><span className="text-slate-500">Order Date:</span> <strong>01/10/2026</strong></div>
              <div><span className="text-slate-500">Issued By:</span> <strong>Dr. Roshan Jacob, Commissioner</strong></div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            Citing <strong>DPCO-2013 Para 25</strong>, Supreme Court reference <strong>W.P(C) No. 717/2026</strong> (<em>Sanjay Kulshreshtha vs Union of India &amp; Others</em>), and powers under <strong>Drugs and Cosmetics Act 1940 Sections 18(B), 22(1)(cca), and 22(1)(d)</strong>, UPFSDA has directed all licensed pharmacies in Uttar Pradesh to self-disclose key details publicly.
          </p>

          {/* 4 Directives */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-[#f8fbfa] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#073431]">
                <Store className="h-4 w-4 text-emerald-700" />
                1. Retail Pharmacy Public Website
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> Licence details: pharmacy name, licence number, holder name &amp; premises address.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> Appointed pharmacist details: name, registration number &amp; photograph.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> Weekly stock details (साप्ताहिक स्टॉक विवरण).</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#f8fbfa] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#073431]">
                <QrCode className="h-4 w-4 text-emerald-700" />
                2 &amp; 4. Regular Updates &amp; Counter QR
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> Published information must be updated regularly.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> Pharmacy Website URL must be displayed prominently at the counter.</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> Accessible to customers via App / QR code.</li>
              </ul>
            </div>
          </div>

          {/* 3. Hospital Pharmacy Price Table */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#073431]">
              <Building2 className="h-4 w-4 text-blue-700" />
              3. Hospital &amp; In-Patient Pharmacy Price Disclosure Format
            </div>
            <p className="text-xs text-slate-600">
              Pharmacies operating inside hospital premises or for in-patients (where patients have no practical alternative) must publish their price list in the following format:
            </p>
            <div className="overflow-x-auto rounded-xl border border-blue-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-blue-50 text-[#073431]">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">Manufacturer name</th>
                    <th className="px-3 py-2.5 font-bold">Brand name</th>
                    <th className="px-3 py-2.5 font-bold">Generic Drug Name</th>
                    <th className="px-3 py-2.5 font-bold">PTR (Price to Retail / Hospital)</th>
                    <th className="px-3 py-2.5 font-bold">PTC (Price to Consumer)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-500">
                  <tr>
                    <td className="px-3 py-2">Example Pharma</td>
                    <td className="px-3 py-2">Brand Tab</td>
                    <td className="px-3 py-2">Generic Salt</td>
                    <td className="px-3 py-2">Hospital purchase rate</td>
                    <td className="px-3 py-2">Patient selling price</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="text-[11px] text-slate-600 space-y-0.5">
              <div><strong>a. PTR (Price to Retail):</strong> Purchase rate at which the hospital pharmacy buys from the manufacturer/marketer.</div>
              <div><strong>b. PTC (Price to Consumer):</strong> Selling price charged to the patient by the hospital pharmacy.</div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <strong>Note:</strong> As stated in the order, this is a public interest <em>self-disclosure</em> directive and not a price-control order. IsoPharmacy helps pharmacies publish their website, stock snapshots, hospital disclosure tables, and counter QR codes quickly. Platform verification is not government approval or certification; each pharmacy remains responsible for accurate disclosures under applicable law.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-slate-500">
              Need your pharmacy website ready under the UPFSDA directive?
            </p>
            <Link
              href="/register"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#073431] px-6 text-sm font-semibold text-white hover:opacity-90"
            >
              Get Your Pharmacy Website · Register With Us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
