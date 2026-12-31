"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { formatInr } from "@/lib/utils";

const PLANS = [
  {
    key: "basic",
    name: "Basic",
    badge: null as string | null,
    monthlyPrice: 149,
    yearlyPrice: 1499,
    description: "Essential UPFSDA-ready website for standalone retail medical shops.",
    featured: false,
    features: [
      "Branded public pharmacy website",
      "Licence & pharmacist details display",
      "Separate internal & weekly published stock",
      "Counter QR code (PNG, SVG & printable A4 PDF)",
      "Mobile-first responsive design",
      "Direct WhatsApp & call buttons",
    ],
  },
  {
    key: "standard",
    name: "Standard",
    badge: "Most Picked",
    monthlyPrice: 249,
    yearlyPrice: 2499,
    description: "Complete solution for growing retail pharmacies with custom domain & Excel tools.",
    featured: true,
    features: [
      "Everything in Basic plan",
      "Choice of all modern website templates",
      "Custom domain mapping & SSL setup",
      "Excel bulk import & export",
      "Publication history & snapshot rollback",
      "Priority WhatsApp & setup support",
    ],
  },
  {
    key: "hospital",
    name: "Hospital Pharmacy",
    badge: "Hospital Premise",
    monthlyPrice: 499,
    yearlyPrice: 4999,
    description: "Purpose-built for hospital premise & in-patient pharmacies with PTR/PTC disclosures.",
    featured: false,
    features: [
      "Everything in Standard plan",
      "Hospital-grade institutional templates",
      "Manufacturer, Brand & Generic disclosures",
      "Configurable PTR (Hospital) & PTC (Patient) table",
      "Hospital registration & department info",
      "Dedicated onboarding & staff access controls",
    ],
  },
];

export function PricingSection() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const isYearly = billing === "yearly";

  return (
    <div>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Pricing
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#073431] sm:text-4xl">
            Simple, Transparent Plans
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Choose monthly or yearly billing. All prices are exclusive of 18% GST.
          </p>
        </div>

        {/* Monthly / Yearly Toggle */}
        <div className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setBilling("monthly")}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition-all ${
              !isYearly
                ? "bg-[#073431] text-white shadow-xs"
                : "text-slate-600 hover:text-[#073431]"
            }`}
          >
            Monthly
          </button>

          <button
            type="button"
            onClick={() => setBilling("yearly")}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition-all ${
              isYearly
                ? "bg-[#073431] text-white shadow-xs"
                : "text-slate-600 hover:text-[#073431]"
            }`}
          >
            Yearly
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isYearly
                  ? "bg-amber-400 text-[#073431]"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              3 Mo Free
            </span>
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const featured = plan.featured;
          const displayPrice = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
          const originalYearly = plan.monthlyPrice * 12;

          return (
            <div
              key={plan.key}
              className={`relative flex flex-col justify-between rounded-3xl p-7 ${
                featured
                  ? "bg-[#073431] text-white shadow-xl shadow-emerald-950/20 ring-2 ring-amber-400"
                  : "border border-slate-200 bg-white text-slate-900 shadow-xs"
              }`}
            >
              {featured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#073431] shadow-sm whitespace-nowrap">
                  Most Picked
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  {plan.badge && !featured && (
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-[10px] font-bold text-blue-800">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-1.5 text-xs ${
                    featured ? "text-emerald-100/75" : "text-slate-500"
                  }`}
                >
                  {plan.description}
                </p>

                {/* Free Months Callout (Yearly only) */}
                {isYearly && (
                  <div
                    className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                      featured
                        ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                        : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    }`}
                  >
                    <Sparkles className="h-3 w-3 shrink-0" />
                    First 3 Months Free
                  </div>
                )}

                {/* Price */}
                <div className={`${isYearly ? "mt-3" : "mt-5"} flex flex-wrap items-baseline gap-2`}>
                  <span className="text-4xl font-bold tracking-tight">
                    {formatInr(displayPrice)}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      featured ? "text-amber-300" : "text-slate-500"
                    }`}
                  >
                    + 18% GST / {isYearly ? "year" : "month"}
                  </span>
                </div>

                {isYearly && (
                  <p
                    className={`mt-1 text-xs ${
                      featured ? "text-emerald-100/70" : "text-slate-500"
                    }`}
                  >
                    <span className="line-through mr-1.5">{formatInr(originalYearly)}</span>
                    Annual plan with first 3 months free
                  </p>
                )}

                <ul
                  className={`mt-6 space-y-2.5 text-sm ${
                    featured ? "text-emerald-50/90" : "text-slate-600"
                  }`}
                >
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          featured ? "text-[#dcf5b0]" : "text-emerald-600"
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/register"
                className={`mt-8 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold transition-all ${
                  featured
                    ? "bg-[#dcf5b0] text-[#073431] hover:brightness-95"
                    : "bg-[#073431] text-white hover:opacity-90"
                }`}
              >
                Register With Us for {plan.name}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
