"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { DEFAULT_PLAN_DEFINITIONS } from "@/lib/constants";
import { formatInr } from "@/lib/utils";
import { usePlatformLang } from "@/components/landing/PlatformLangContext";

export interface PublicPlanItem {
  key: string;
  name: string;
  badge?: string;
  isFeatured?: boolean;
  description: string;
  monthlyPriceInr: number;
  annualPriceInr: number;
  features: readonly string[];
}

export function PricingSection({
  plans,
  offers = [],
}: {
  plans?: readonly PublicPlanItem[];
  offers?: readonly {
    _id: string;
    title: string;
    badgeText: string;
    description: string;
    validUntil: string;
    showOnPricing?: boolean;
  }[];
}) {
  const { t } = usePlatformLang();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const isYearly = billing === "yearly";
  const activePlans: readonly PublicPlanItem[] =
    plans && plans.length > 0 ? plans : DEFAULT_PLAN_DEFINITIONS;
  const pricingOffers = offers.filter((o) => o.showOnPricing !== false);
  const gstNumber = process.env.NEXT_PUBLIC_GST_NUMBER?.trim() || "";
  const taxNote = gstNumber ? "+ 18% GST" : t("No GST charged", "कोई GST नहीं");

  return (
    <div>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            {t("Pricing", "कीमत व प्लान")}
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#073431] sm:text-4xl">
            {t("Simple, Transparent Plans", "आसान और पारदर्शी प्लान")}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {gstNumber
              ? t(
                  `Choose monthly or yearly billing. Prices exclude 18% GST (GSTIN: ${gstNumber}).`,
                  `मासिक या वार्षिक बिलिंग चुनें। कीमतों में 18% GST अतिरिक्त है (GSTIN: ${gstNumber})।`
                )
              : t(
                  "Simple monthly or yearly billing. No hidden fees, no setup charges.",
                  "आसान मासिक या वार्षिक बिलिंग। कोई छुपा शुल्क या सेटअप चार्ज नहीं।"
                )}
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
            {t("Monthly", "मासिक")}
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
            {t("Yearly", "वार्षिक")}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isYearly
                  ? "bg-amber-400 text-[#073431]"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {t("3 Mo Free", "3 माह फ्री")}
            </span>
          </button>
        </div>
      </div>

      {pricingOffers.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {pricingOffers.map((o) => (
            <div
              key={o._id}
              className="flex w-full min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:min-w-[260px]"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#073431] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#dcf5b0]">
                  {o.badgeText || t("Offer", "ऑफर")}
                </span>
                <span className="font-bold">{o.title}</span>
              </div>
              {o.validUntil && (
                <span className="font-semibold text-amber-800">
                  {t(`Valid till ${o.validUntil}`, `${o.validUntil} तक मान्य`)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {activePlans.map((plan) => {
          const featured = Boolean(plan.isFeatured || plan.key === "standard");
          const displayPrice = isYearly ? plan.annualPriceInr : plan.monthlyPriceInr;
          const originalYearly = plan.monthlyPriceInr * 12;

          return (
            <div
              key={plan.key}
              className={`relative flex flex-col justify-between rounded-3xl p-5 sm:p-7 ${
                featured
                  ? "bg-[#073431] text-white shadow-xl shadow-emerald-950/20 ring-2 ring-amber-400"
                  : "border border-slate-200 bg-white text-slate-900 shadow-xs"
              }`}
            >
              {featured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#073431] shadow-sm whitespace-nowrap">
                  {plan.badge || t("Most Picked", "सबसे लोकप्रिय")}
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

                {isYearly && (
                  <div
                    className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                      featured
                        ? "border border-amber-400/30 bg-amber-400/20 text-amber-300"
                        : "border border-emerald-200 bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    <Sparkles className="h-3 w-3 shrink-0" />
                    {t("First 3 Months Free · Till 31 Mar 2027", "पहले 3 महीने फ्री · 31 मार्च 2027 तक")}
                  </div>
                )}

                <div className={`${isYearly ? "mt-3" : "mt-5"} flex flex-wrap items-baseline gap-2`}>
                  <span className="text-4xl font-bold tracking-tight">
                    {formatInr(displayPrice)}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      featured ? "text-amber-300" : "text-slate-500"
                    }`}
                  >
                    {gstNumber ? `${taxNote} / ` : "/ "}
                    {isYearly ? t("12 months", "12 महीने") : t("month", "महीना")}
                  </span>
                </div>

                {isYearly && originalYearly > displayPrice && (
                  <p
                    className={`mt-1 text-xs ${
                      featured ? "text-emerald-100/80" : "text-slate-600"
                    }`}
                  >
                    <span className="mr-1.5 line-through opacity-75">{formatInr(originalYearly)}</span>
                    {t(
                      `Pay for 9 months (${formatInr(plan.monthlyPriceInr)} × 9 = ${formatInr(plan.monthlyPriceInr * 9)}), get 12 months total`,
                      `सिर्फ 9 महीने का भुगतान (${formatInr(plan.monthlyPriceInr)} × 9 = ${formatInr(plan.monthlyPriceInr * 9)}), पूरे 12 महीने पाएँ`
                    )}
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
                href={`/register?plan=${encodeURIComponent(plan.key)}&billing=${isYearly ? "annual" : "monthly"}`}
                className={`mt-8 inline-flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold transition-all ${
                  featured
                    ? "bg-[#dcf5b0] text-[#073431] hover:brightness-95"
                    : "bg-[#073431] text-white hover:opacity-90"
                }`}
              >
                {t(`Register With Us for ${plan.name}`, `${plan.name} के लिए रजिस्टर करें`)}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
