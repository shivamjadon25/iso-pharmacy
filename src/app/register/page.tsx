"use client";

import { useState } from "react";
import Link from "next/link";
import { Store, Building2, ArrowLeft, CheckCircle2, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OperatingHoursPicker } from "@/components/ui/operating-hours-picker";
import { MandateTicker } from "@/components/landing/MandateTicker";
import { TemplateThumbnail } from "@/components/templates/TemplateThumbnail";
import { BUILT_IN_TEMPLATES } from "@/lib/constants";

export default function RegisterInquiryPage() {
  const [pharmacyType, setPharmacyType] = useState<"retail" | "hospital">("retail");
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
    licenceNumber: "",
    licenceType: "Form 20 / 21 Retail",
    licenceHolderName: "",
    issuingAuthority: "Food Safety and Drug Administration, Uttar Pradesh",
    pharmacistName: "",
    pharmacistRegNumber: "",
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

  const filteredTemplates = BUILT_IN_TEMPLATES.filter(
    (t) => t.category === pharmacyType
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
    <div className="min-h-screen bg-[#f4fbf9]">
      <MandateTicker />
      <div className="px-4 py-10 sm:py-12">
        <div className="mx-auto w-full max-w-3xl">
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

        <Card className="rounded-3xl border-slate-200/80 shadow-lg shadow-emerald-950/5">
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
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl text-[#073431]">
                  Launch Your Pharmacy Website
                </CardTitle>
                <CardDescription>
                  Share your details once. Our team creates your complete website and sends your dashboard login. Fields marked * are required.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-8">
                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                      {error}
                    </div>
                  )}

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
                        <Input value={form.preferredSubdomain} onChange={(e) => set("preferredSubdomain", e.target.value)} placeholder="e.g., sharma-medical" />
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

                  {/* 4. LICENCE & PHARMACIST (OPTIONAL) */}
                  <section className="space-y-4 border-t border-slate-100 pt-6">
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

                  {/* 5. PREFERRED TEMPLATE */}
                  <section className="space-y-3 border-t border-slate-100 pt-6">
                    <h3 className="text-sm font-bold text-[#073431]">
                      5. Pick Your Preferred Website Design
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {filteredTemplates.map((tpl) => (
                        <TemplateThumbnail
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

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#073431] text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {loading ? "Submitting Request..." : "Submit Website Request"}
                  </button>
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
