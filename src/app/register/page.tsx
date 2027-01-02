"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Store, Building2, ArrowLeft, CheckCircle2, Send, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OperatingHoursPicker } from "@/components/ui/operating-hours-picker";
import { LiveTemplateCard } from "@/components/templates/LiveTemplateCard";
import { BUILT_IN_TEMPLATES, DEFAULT_PLAN_DEFINITIONS } from "@/lib/constants";
import { formatInr } from "@/lib/utils";

export default function RegisterInquiryPage() {
  const [pharmacyType, setPharmacyType] = useState<"retail" | "hospital">("retail");
  const [tplFilter, setTplFilter] = useState<"all" | "retail" | "hospital">("all");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [lockedPlan, setLockedPlan] = useState<string | null>(null);
  const [plans, setPlans] = useState<readonly any[]>(DEFAULT_PLAN_DEFINITIONS);
  const [form, setForm] = useState({
    pharmacyName: "",
    legalBusinessName: "",
    ownerName: "",
    email: "",
    phone: "",
    whatsappNumber: "",
    addressLine1: "",
    city: "Agra",
    district: "Agra",
    state: "Uttar Pradesh",
    pinCode: "",
    googleMapsUrl: "",
    operatingHoursSummary: "Mon-Sat: 9:00 AM - 9:00 PM, Sun: 10:00 AM - 2:00 PM",
    description: "",
    preferredSubdomain: "",
    preferredTemplateKey: "mediheal-emerald",
    preferredPlanKey: "standard" as "basic" | "standard" | "premium",
    preferredBillingCycle: "monthly" as "monthly" | "annual",
    language: "en" as "en" | "hi",
    licenceNumber: "",
    licenceType: "Form 20 / 21 Retail",
    licenceHolderName: "",
    issuingAuthority: "Food Safety and Drug Administration, Uttar Pradesh",
    pharmacistName: "",
    pharmacistRegNumber: "",
    pharmacistPhotoUrl: "",
    pharmacistCouncil: "Uttar Pradesh Pharmacy Council",
    publicDisplayConsent: false,
    hospitalName: "",
    hospitalDepartment: "",
    hospitalRegistrationDetails: "",
    message: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (k: keyof typeof form, v: string | boolean) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  function goToStep(next: 1 | 2 | 3) {
    setError("");
    if (next > 1) {
      if (!form.pharmacyName.trim() || !form.ownerName.trim() || !form.email.trim() || !form.phone.trim()) {
        setError("Please fill in Pharmacy Name, Owner Name, Email, and Phone before continuing.");
        setStep(1);
        return;
      }
      if (!form.addressLine1.trim() || !form.city.trim() || !form.pinCode.trim()) {
        setError("Please fill in Street Address, City, and PIN Code before continuing.");
        setStep(1);
        return;
      }
    }
    setStep(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const planParam = params.get("plan");
    const billingParam = params.get("billing");
    if (planParam === "basic" || planParam === "standard" || planParam === "premium") {
      setLockedPlan(planParam);
      setForm((prev) => ({
        ...prev,
        preferredPlanKey: planParam,
        preferredBillingCycle: billingParam === "annual" ? "annual" : "monthly",
      }));
      if (planParam === "premium") {
        setPharmacyType("hospital");
        setTplFilter("hospital");
        setForm((prev) => ({ ...prev, preferredTemplateKey: "apex-medcenter" }));
      }
    }

    fetch("/api/public/plans")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.plans) && d.plans.length > 0) setPlans(d.plans);
      })
      .catch(() => {
        // fallback to defaults
      });
  }, []);

  const retailCount = BUILT_IN_TEMPLATES.filter((t) => t.category === "retail").length;
  const hospitalCount = BUILT_IN_TEMPLATES.filter((t) => t.category === "hospital").length;
  const filteredTemplates = BUILT_IN_TEMPLATES.filter(
    (t) => tplFilter === "all" || t.category === tplFilter
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/public/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyType,
          ...form,
          whatsappNumber: form.whatsappNumber || form.phone,
          district: form.district || form.city,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit inquiry. Please check all required fields.");
        setLoading(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f4fbf9]">
      <div className="px-3 py-6 sm:px-4 sm:py-12">
        <div className="mx-auto w-full max-w-4xl">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#073431]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to IsoPharmacy
        </Link>

        <div className="mb-6 flex justify-center">
          <img
            src="/brand/isopharmacy-logo.jpg"
            alt="IsoPharmacy"
            className="h-14 w-auto object-contain mix-blend-multiply"
          />
        </div>

        <Card className="overflow-hidden rounded-3xl border-slate-200/80 shadow-xl shadow-emerald-950/8">
          {submitted ? (
            <CardContent className="p-8 sm:p-12 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#dff7e7] text-[#176c3f]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-[#073431]">
                Website Request Received!
              </h2>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-slate-600">
                Thank you, <strong>{form.ownerName}</strong>. Our team has received all details for <strong>{form.pharmacyName}</strong> and will contact you shortly on <strong>{form.phone}</strong>. Your website goes live within 30 minutes once confirmed.
              </p>
              <div className="pt-3">
                <Button asChild className="rounded-full bg-[#073431] hover:opacity-90">
                  <Link href="/">Back to Home</Link>
                </Button>
              </div>
            </CardContent>
          ) : (
            <>
              <CardHeader className="border-b border-emerald-950/10 bg-gradient-to-br from-[#073431] via-[#0b4541] to-[#073431] px-6 py-8 text-center text-white sm:px-10">
                <span className="mx-auto inline-flex items-center rounded-full bg-[#dcf5b0] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#073431]">
                  Live in 30 Minutes
                </span>
                <CardTitle className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Launch Your Pharmacy Website
                </CardTitle>
                <CardDescription className="mx-auto mt-1.5 max-w-xl text-sm text-emerald-100/80">
                  Share your details once. Our team builds your complete website in English or Hindi and sends your login credentials.
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-6">
                {/* Clean 3-Step Progress Bar */}
                <div className="mb-6 grid grid-cols-3 gap-2">
                  {[
                    { n: 1 as const, label: "1. Shop Info" },
                    { n: 2 as const, label: "2. Licence" },
                    { n: 3 as const, label: "3. Design & Plan" },
                  ].map((s) => (
                    <button
                      key={s.n}
                      type="button"
                      onClick={() => goToStep(s.n)}
                      className={`rounded-xl border px-2 py-2.5 text-center text-[11px] font-bold transition-all sm:text-xs ${
                        step === s.n
                          ? "border-[#073431] bg-[#073431] text-white shadow-xs"
                          : step > s.n
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  {/* STEP 1: TYPE, BASIC INFO & ADDRESS */}
                  <div className={step === 1 ? "space-y-6" : "hidden"}>
                  {/* 1. PHARMACY TYPE */}
                  <section className="space-y-3">
                    <h3 className="text-sm font-bold text-[#073431]">
                      1. What type of pharmacy are you registering?
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPharmacyType("retail");
                          set("preferredTemplateKey", "mediheal-emerald");
                        }}
                        className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                          pharmacyType === "retail"
                            ? "border-[#073431] bg-[#eef7f5]"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <Store className="h-5 w-5 text-[#073431]" />
                          {pharmacyType === "retail" && <CheckCircle2 className="h-4 w-4 text-[#073431]" />}
                        </div>
                        <div className="mt-2 text-sm font-semibold text-slate-900">
                          Normal Retail Medical Shop
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">Standalone medical store or retail pharmacy.</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPharmacyType("hospital");
                          set("preferredTemplateKey", "apex-medcenter");
                          set("preferredPlanKey", "premium");
                        }}
                        className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                          pharmacyType === "hospital"
                            ? "border-[#073431] bg-[#eef7f5]"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <Building2 className="h-5 w-5 text-[#073431]" />
                          {pharmacyType === "hospital" && <CheckCircle2 className="h-4 w-4 text-[#073431]" />}
                        </div>
                        <div className="mt-2 text-sm font-semibold text-slate-900">
                          Hospital Pharmacy
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">Hospital-attached or institutional department.</p>
                      </button>
                    </div>
                  </section>

                  {/* 2. BASIC & CONTACT DETAILS */}
                  <section className="space-y-4 border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-bold text-[#073431]">
                      2. Basic &amp; Contact Information
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Pharmacy / Shop Name *</Label>
                        <Input required value={form.pharmacyName} onChange={(e) => set("pharmacyName", e.target.value)} placeholder="Sharma Medical Store" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Legal Business Name (Optional)</Label>
                        <Input value={form.legalBusinessName} onChange={(e) => set("legalBusinessName", e.target.value)} placeholder="Sharma Enterprises" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Owner / Contact Person *</Label>
                        <Input required value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} placeholder="Full name" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Owner Email (for login) *</Label>
                        <Input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="owner@pharmacy.in" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Phone Number *</Label>
                        <Input required value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98XXXXXXXX" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>WhatsApp Number</Label>
                        <Input value={form.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} placeholder="Same as phone if blank" />
                      </div>
                    </div>

                    {pharmacyType === "hospital" && (
                      <div className="grid gap-4 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 sm:grid-cols-2">
                        <div className="sm:col-span-2 text-xs font-bold uppercase text-blue-900">
                          Hospital Details
                        </div>
                        <div className="space-y-1.5">
                          <Label>Hospital Name</Label>
                          <Input value={form.hospitalName} onChange={(e) => set("hospitalName", e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Department</Label>
                          <Input value={form.hospitalDepartment} onChange={(e) => set("hospitalDepartment", e.target.value)} placeholder="OPD / IPD Pharmacy" />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label>Hospital Registration Details (Optional)</Label>
                          <Input value={form.hospitalRegistrationDetails} onChange={(e) => set("hospitalRegistrationDetails", e.target.value)} />
                        </div>
                      </div>
                    )}
                  </section>

                  {/* 3. ADDRESS & HOURS */}
                  <section className="space-y-4 border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-bold text-[#073431]">
                      3. Address &amp; Operating Hours
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Full Street Address &amp; Landmark *</Label>
                        <Input required value={form.addressLine1} onChange={(e) => set("addressLine1", e.target.value)} placeholder="Shop 12, Sanjay Place Market" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>City *</Label>
                        <Input required value={form.city} onChange={(e) => set("city", e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>PIN Code *</Label>
                        <Input required value={form.pinCode} onChange={(e) => set("pinCode", e.target.value)} placeholder="282002" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>State *</Label>
                        <Input required value={form.state} onChange={(e) => set("state", e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Preferred Website Name</Label>
                        <Input value={form.preferredSubdomain} onChange={(e) => set("preferredSubdomain", e.target.value)} placeholder="e.g., city-medical" />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Operating Hours</Label>
                        <OperatingHoursPicker
                          value={form.operatingHoursSummary}
                          onChange={(val) => set("operatingHoursSummary", val)}
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Google Maps Link (Optional)</Label>
                        <Input value={form.googleMapsUrl} onChange={(e) => set("googleMapsUrl", e.target.value)} placeholder="https://maps.google.com/..." />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Short About Your Pharmacy (Optional)</Label>
                        <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="2-3 sentences shown on your website..." />
                      </div>
                    </div>
                  </section>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#073431] px-7 text-sm font-semibold text-white shadow-xs hover:opacity-90"
                    >
                      Continue to Licence &amp; Pharmacist →
                    </button>
                  </div>
                  </div>

                  {/* STEP 2: LICENCE & PHARMACIST (OPTIONAL) */}
                  <div className={step === 2 ? "space-y-6" : "hidden"}>
                  {/* 4. LICENCE & PHARMACIST (OPTIONAL) */}
                  <section className="space-y-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#073431]">
                        4. Licence &amp; Pharmacist Details (Optional to start)
                      </h3>
                      <p className="text-xs text-slate-500">
                        You can share these now or send them later over WhatsApp.
                      </p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Drug Licence Number</Label>
                        <Input value={form.licenceNumber} onChange={(e) => set("licenceNumber", e.target.value)} placeholder="UP-AGR-20B-XXXXXX" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Licence Holder Name</Label>
                        <Input value={form.licenceHolderName} onChange={(e) => set("licenceHolderName", e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Responsible Pharmacist Name</Label>
                        <Input value={form.pharmacistName} onChange={(e) => set("pharmacistName", e.target.value)} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Pharmacist Reg. Number</Label>
                        <Input value={form.pharmacistRegNumber} onChange={(e) => set("pharmacistRegNumber", e.target.value)} />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Pharmacist Photo URL (Required under UPFSDA Order 838)</Label>
                        <Input
                          value={form.pharmacistPhotoUrl}
                          onChange={(e) => set("pharmacistPhotoUrl", e.target.value)}
                          placeholder="Paste photo link (Google Drive/URL) or send directly on WhatsApp"
                        />
                      </div>
                      <label className="flex items-start gap-2.5 text-xs text-slate-600 sm:col-span-2">
                        <input
                          type="checkbox"
                          checked={form.publicDisplayConsent}
                          onChange={(e) => set("publicDisplayConsent", e.target.checked)}
                          className="mt-0.5 h-4 w-4"
                        />
                        <span>
                          I confirm consent has been obtained to publicly display the pharmacist&apos;s applicable details on the pharmacy website.
                        </span>
                      </label>
                    </div>
                  </section>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="inline-flex h-11 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#073431] px-7 text-sm font-semibold text-white shadow-xs hover:opacity-90"
                    >
                      Continue to Design &amp; Plan →
                    </button>
                  </div>
                  </div>

                  {/* STEP 3: TEMPLATE & PLAN (LAZILY MOUNTED FOR FAST INITIAL LOAD) */}
                  {step === 3 && (
                  <div className="space-y-8">
                  {/* 5. PREFERRED TEMPLATE */}
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#073431]">
                          5. Pick Your Website Language &amp; Design ({BUILT_IN_TEMPLATES.length} Templates)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Every template works smoothly on mobile and supports both English &amp; Hindi.
                        </p>
                      </div>
                      <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
                        {(["all", "retail", "hospital"] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setTplFilter(f)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                              tplFilter === f
                                ? "bg-[#073431] text-white"
                                : "text-slate-600 hover:text-[#073431]"
                            }`}
                          >
                            {f === "all"
                              ? `All (${BUILT_IN_TEMPLATES.length})`
                              : f === "retail"
                              ? `Retail (${retailCount})`
                              : `Hospital (${hospitalCount})`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Website Language Picker */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {([
                        { key: "en", title: "English Website", desc: "All headings, menu & medicine catalogue in English." },
                        { key: "hi", title: "हिंदी वेबसाइट (Hindi)", desc: "पूरी वेबसाइट, मेन्यू और दवा सूची हिंदी में।" },
                      ] as const).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => set("language", opt.key)}
                          className={`flex items-start justify-between rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                            form.language === opt.key
                              ? "border-[#073431] bg-[#eef7f5]"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div>
                            <div className="text-sm font-bold text-[#073431]">{opt.title}</div>
                            <div className="mt-0.5 text-xs text-slate-500">{opt.desc}</div>
                          </div>
                          {form.language === opt.key && (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#073431]" />
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="grid max-h-[640px] grid-cols-1 items-start gap-4 overflow-y-auto rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3 sm:grid-cols-2">
                      {filteredTemplates.map((tpl) => (
                        <LiveTemplateCard
                          key={tpl.key}
                          template={tpl}
                          selected={form.preferredTemplateKey === tpl.key}
                          onClick={() => set("preferredTemplateKey", tpl.key)}
                        />
                      ))}
                    </div>
                    <div className="space-y-1.5 pt-2">
                      <Label>Extra Notes (Optional)</Label>
                      <Textarea value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="Anything else you want us to know?" />
                    </div>
                  </section>

                  {/* 6. SELECT PLAN & BILLING CYCLE */}
                  <section className="space-y-4 border-t border-slate-100 pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#073431]">
                          6. Choose Your Plan &amp; Billing
                        </h3>
                        <p className="text-xs text-slate-500">
                          {process.env.NEXT_PUBLIC_GST_NUMBER
                            ? `Prices exclude 18% GST (GSTIN: ${process.env.NEXT_PUBLIC_GST_NUMBER}). `
                            : "Simple transparent pricing. "}
                          On Yearly, pay for 9 months and get <strong>12 full months (first 3 months free, till 31 March 2027)</strong>.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {lockedPlan && (
                          <button
                            type="button"
                            onClick={() => setLockedPlan(null)}
                            className="text-xs font-semibold text-emerald-700 underline underline-offset-2 hover:text-[#073431]"
                          >
                            Change plan
                          </button>
                        )}
                        <div className={`inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-1 ${lockedPlan ? "opacity-60 pointer-events-none" : ""}`}>
                          <button
                            type="button"
                            disabled={Boolean(lockedPlan)}
                            onClick={() => set("preferredBillingCycle", "monthly")}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                              form.preferredBillingCycle === "monthly"
                                ? "bg-[#073431] text-white shadow-xs"
                                : "text-slate-600 hover:text-[#073431]"
                            }`}
                          >
                            Monthly
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(lockedPlan)}
                            onClick={() => set("preferredBillingCycle", "annual")}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                              form.preferredBillingCycle === "annual"
                                ? "bg-[#073431] text-white shadow-xs"
                                : "text-slate-600 hover:text-[#073431]"
                            }`}
                          >
                            Yearly
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                form.preferredBillingCycle === "annual"
                                  ? "bg-amber-400 text-[#073431]"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              3 Mo Free
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      {plans.map((p: any) => {
                        const isSelected = form.preferredPlanKey === p.key;
                        const isDisabled = Boolean(lockedPlan && lockedPlan !== p.key);
                        const isYearly = form.preferredBillingCycle === "annual";
                        const price = isYearly ? p.annualPriceInr : p.monthlyPriceInr;
                        const originalYearly = p.monthlyPriceInr * 12;

                        return (
                          <button
                            key={p.key}
                            type="button"
                            disabled={isDisabled}
                            onClick={() => set("preferredPlanKey", p.key)}
                            className={`relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                              isSelected
                                ? "border-[#073431] bg-[#eef7f5] shadow-sm"
                                : isDisabled
                                ? "border-slate-200 bg-slate-50 opacity-45 cursor-not-allowed"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[#073431]">{p.name}</span>
                              {isSelected && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#073431]" />
                              )}
                            </div>

                            {p.badge && (
                              <span className="mt-1 inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                {p.badge}
                              </span>
                            )}

                            {isYearly && (
                              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                <Sparkles className="h-2.5 w-2.5" /> First 3 Months Free (Till 31 Mar 2027)
                              </span>
                            )}

                            <div className="mt-2 flex flex-wrap items-baseline gap-1">
                              <span className="text-2xl font-extrabold text-[#073431]">
                                {formatInr(price)}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500">
                                {process.env.NEXT_PUBLIC_GST_NUMBER ? "+ GST / " : "/ "}
                                {isYearly ? "12 mo" : "mo"}
                              </span>
                            </div>

                            {isYearly && originalYearly > price && (
                              <span className="text-[10px] text-slate-500">
                                <span className="line-through mr-1">{formatInr(originalYearly)}</span>
                                Pay 9 mo ({formatInr(p.monthlyPriceInr)} × 9)
                              </span>
                            )}

                            <p className="mt-1.5 text-[11px] leading-snug text-slate-600">
                              {p.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="inline-flex h-12 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#073431] px-6 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      {loading ? "Submitting Request..." : "Submit Website Request"}
                    </button>
                  </div>
                  </div>
                  )}
                </form>

                <p className="mt-4 text-center text-xs text-slate-500">
                  Already onboarded?{" "}
                  <Link href="/login" className="font-semibold text-[#073431] hover:underline">
                    Sign in to your dashboard
                  </Link>
                </p>
              </CardContent>
            </>
          )}
        </Card>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
          <span>Powered by</span>
          <a href="https://isomorphic.in" target="_blank" rel="noopener noreferrer" className="inline-flex items-center hover:opacity-80">
            <img src="/brand/isomorphic-logo.png" alt="isomorphic.in" className="h-4 w-auto object-contain" />
          </a>
        </p>
        </div>
      </div>
    </div>
  );
}
