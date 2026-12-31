"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Store,
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Save,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TemplateThumbnail } from "@/components/templates/TemplateThumbnail";
import { IsomorphicEyesLoader } from "@/components/ui/isomorphic-loader";
import { BUILT_IN_TEMPLATES, COLOR_PRESETS } from "@/lib/constants";

const STEPS = [
  "Pharmacy Type",
  "Basic & Address",
  "Licence & Pharmacist",
  "Template & Branding",
  "Review & Launch",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [pharmacyType, setPharmacyType] = useState<"retail" | "hospital">("retail");
  const [slug, setSlug] = useState("");
  const [details, setDetails] = useState({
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
    description: "",
    hospitalName: "",
    hospitalAddress: "",
    hospitalRegistrationDetails: "",
    hospitalDepartment: "",
  });
  const [licence, setLicence] = useState({
    licenceNumber: "",
    licenceType: "Form 20 / 21 Retail",
    holderName: "",
    issuingAuthority: "Food Safety and Drug Administration, Uttar Pradesh",
  });
  const [pharmacist, setPharmacist] = useState({
    fullName: "",
    registrationNumber: "",
    pharmacyCouncil: "Uttar Pradesh Pharmacy Council",
    publicDisplayConsent: false,
  });
  const [settings, setSettings] = useState({
    templateKey: "modern-pharmacy",
    websiteTitle: "",
    heroHeadline: "Quality Medicines & Transparent Information",
    heroSubheadline: "Browse our latest published medicine catalogue, hours, and contact details.",
    primaryColor: "#047857",
    secondaryColor: "#065f46",
  });

  useEffect(() => {
    fetch("/api/tenant/onboarding")
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data?.tenant) return;
        setPharmacyType(data.tenant.pharmacyType || "retail");
        setSlug(data.tenant.slug || "");
        setStep(Math.min(5, Math.max(1, data.tenant.onboardingStep || 1)));
        if (data.details) {
          setDetails((prev) => ({ ...prev, ...data.details }));
        }
        if (data.licence) {
          setLicence((prev) => ({ ...prev, ...data.licence }));
        }
        if (data.pharmacist) {
          setPharmacist((prev) => ({ ...prev, ...data.pharmacist }));
        }
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const filteredTemplates = BUILT_IN_TEMPLATES.filter(
    (t) => t.category === pharmacyType
  );

  async function saveProgress(nextStep: number, completed = false) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/tenant/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: nextStep,
          completed,
          pharmacyType,
          slug: slug || undefined,
          details,
          licence: licence.licenceNumber ? licence : undefined,
          pharmacist: pharmacist.registrationNumber ? pharmacist : undefined,
          settings: {
            ...settings,
            websiteTitle: settings.websiteTitle || details.pharmacyName || "My Pharmacy",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save onboarding progress.");
        setSaving(false);
        return false;
      }
      if (data.tenant?.slug) setSlug(data.tenant.slug);
      setMessage(completed ? "Website activated!" : "Progress saved.");
      if (completed) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setStep(nextStep);
      }
      return true;
    } catch {
      setError("Network error while saving.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4fbf9]">
        <IsomorphicEyesLoader label="Loading onboarding wizard..." size="lg" />
      </div>
    );
  }

  const progressPct = Math.round((step / STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Guided Pharmacy Setup
            </h1>
            <p className="text-sm text-slate-600">
              Configure your branded website in 15–30 minutes. Save & resume anytime.
            </p>
          </div>
          <Badge variant="outline">
            Step {step} of {STEPS.length} • {progressPct}%
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full bg-emerald-700 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
            {message}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>{STEPS[step - 1]}</CardTitle>
            <CardDescription>
              {step === 1 && "Confirm your pharmacy type. This customizes forms and templates."}
              {step === 2 && "Mandatory fields marked with *. Optional fields can be completed later."}
              {step === 3 && "Submitted records enter Pending Platform Review (not government approval)."}
              {step === 4 && "Pick a template and brand colours with instant preview."}
              {step === 5 && "Review your subdomain and launch your private dashboard."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setPharmacyType("retail");
                    setSettings((s) => ({
                      ...s,
                      templateKey: "modern-pharmacy",
                      primaryColor: "#047857",
                      secondaryColor: "#065f46",
                    }));
                  }}
                  className={`rounded-xl border-2 p-5 text-left ${
                    pharmacyType === "retail"
                      ? "border-emerald-600 bg-emerald-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <Store className="h-6 w-6 text-emerald-700" />
                  <div className="mt-3 font-semibold">Normal Retail Medical Shop</div>
                  <p className="mt-1 text-xs text-slate-600">
                    Standalone medical shop or retail pharmacy.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPharmacyType("hospital");
                    setSettings((s) => ({
                      ...s,
                      templateKey: "hospital-professional",
                      primaryColor: "#1d4ed8",
                      secondaryColor: "#1e3a8a",
                    }));
                  }}
                  className={`rounded-xl border-2 p-5 text-left ${
                    pharmacyType === "hospital"
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <Building2 className="h-6 w-6 text-blue-700" />
                  <div className="mt-3 font-semibold">Hospital Pharmacy</div>
                  <p className="mt-1 text-xs text-slate-600">
                    Hospital-attached or institutional pharmacy department.
                  </p>
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Pharmacy / Shop Name *</Label>
                  <Input
                    value={details.pharmacyName}
                    onChange={(e) =>
                      setDetails({ ...details, pharmacyName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Legal Business Name</Label>
                  <Input
                    value={details.legalBusinessName}
                    onChange={(e) =>
                      setDetails({ ...details, legalBusinessName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Website Subdomain *</Label>
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    placeholder="my-pharmacy-agra"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone Number *</Label>
                  <Input
                    value={details.phone}
                    onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>WhatsApp Number</Label>
                  <Input
                    value={details.whatsappNumber}
                    onChange={(e) =>
                      setDetails({ ...details, whatsappNumber: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Complete Street Address</Label>
                  <Input
                    value={details.addressLine1}
                    onChange={(e) =>
                      setDetails({ ...details, addressLine1: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <Input
                    value={details.city}
                    onChange={(e) => setDetails({ ...details, city: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>PIN Code</Label>
                  <Input
                    value={details.pinCode}
                    onChange={(e) => setDetails({ ...details, pinCode: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Google Maps Link (Optional)</Label>
                  <Input
                    value={details.googleMapsUrl}
                    onChange={(e) =>
                      setDetails({ ...details, googleMapsUrl: e.target.value })
                    }
                    placeholder="https://maps.google.com/..."
                  />
                </div>

                {pharmacyType === "hospital" && (
                  <div className="grid gap-4 rounded-xl border border-blue-200 bg-blue-50/60 p-4 sm:col-span-2 sm:grid-cols-2">
                    <div className="sm:col-span-2 text-xs font-semibold uppercase text-blue-800">
                      Hospital Pharmacy Details
                    </div>
                    <div className="space-y-1.5">
                      <Label>Hospital Name</Label>
                      <Input
                        value={details.hospitalName}
                        onChange={(e) =>
                          setDetails({ ...details, hospitalName: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Department</Label>
                      <Input
                        value={details.hospitalDepartment}
                        onChange={(e) =>
                          setDetails({ ...details, hospitalDepartment: e.target.value })
                        }
                        placeholder="OPD / IPD Pharmacy"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Hospital Registration Details (Optional)</Label>
                      <Input
                        value={details.hospitalRegistrationDetails}
                        onChange={(e) =>
                          setDetails({
                            ...details,
                            hospitalRegistrationDetails: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Short Pharmacy Description</Label>
                  <Textarea
                    value={details.description}
                    onChange={(e) =>
                      setDetails({ ...details, description: e.target.value })
                    }
                    placeholder="Serving patients in Agra with transparent published medicine availability..."
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-200 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">Drug Licence Information</h4>
                    <Badge variant="warning">Pending Verification</Badge>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Licence Number (Optional for preview)</Label>
                      <Input
                        value={licence.licenceNumber}
                        onChange={(e) =>
                          setLicence({ ...licence, licenceNumber: e.target.value })
                        }
                        placeholder="UP-AGR-20B-XXXXXX"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Licence Type</Label>
                      <Input
                        value={licence.licenceType}
                        onChange={(e) =>
                          setLicence({ ...licence, licenceType: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Licence Holder Name</Label>
                      <Input
                        value={licence.holderName}
                        onChange={(e) =>
                          setLicence({ ...licence, holderName: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">Responsible Pharmacist</h4>
                    <Badge variant="outline">DPDP Consent Required</Badge>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label>Pharmacist Full Name</Label>
                      <Input
                        value={pharmacist.fullName}
                        onChange={(e) =>
                          setPharmacist({ ...pharmacist, fullName: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Registration Number</Label>
                      <Input
                        value={pharmacist.registrationNumber}
                        onChange={(e) =>
                          setPharmacist({
                            ...pharmacist,
                            registrationNumber: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label>Pharmacy Council</Label>
                      <Input
                        value={pharmacist.pharmacyCouncil}
                        onChange={(e) =>
                          setPharmacist({
                            ...pharmacist,
                            pharmacyCouncil: e.target.value,
                          })
                        }
                      />
                    </div>
                    <label className="flex items-start gap-2.5 text-xs text-slate-700 sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={pharmacist.publicDisplayConsent}
                        onChange={(e) =>
                          setPharmacist({
                            ...pharmacist,
                            publicDisplayConsent: e.target.checked,
                          })
                        }
                        className="mt-0.5 h-4 w-4 rounded border-slate-300"
                      />
                      <span>
                        I confirm consent has been obtained to publicly display the pharmacist&apos;s applicable details on the pharmacy website.
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTemplates.map((tpl) => (
                    <TemplateThumbnail
                      key={tpl.key}
                      template={tpl}
                      selected={settings.templateKey === tpl.key}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          templateKey: tpl.key,
                          primaryColor: tpl.defaultPrimaryColor,
                          secondaryColor: tpl.defaultSecondaryColor,
                        })
                      }
                    />
                  ))}
                </div>

                <div>
                  <Label className="mb-2 block">Colour Presets</Label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setSettings({
                            ...settings,
                            primaryColor: preset.primary,
                            secondaryColor: preset.secondary,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs hover:bg-slate-50"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: preset.primary }}
                        />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Website Hero Headline</Label>
                  <Input
                    value={settings.heroHeadline}
                    onChange={(e) =>
                      setSettings({ ...settings, heroHeadline: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                    <Sparkles className="h-5 w-5" />
                    Ready to launch your pharmacy website!
                  </div>
                  <p className="mt-2 text-sm text-emerald-900">
                    Pharmacy: <strong>{details.pharmacyName}</strong> ({pharmacyType})
                  </p>
                  <p className="text-sm text-emerald-900">
                    Public Preview URL: <strong>/sites/{slug}</strong>
                  </p>
                  <p className="mt-2 text-xs text-emerald-800">
                    After launching, add medicines or import an Excel sheet in your dashboard and click <strong>Publish Public Stock</strong> when ready.
                  </p>
                </div>
              </div>
            )}

            {/* Wizard Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <Button
                variant="outline"
                disabled={step <= 1 || saving}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  disabled={saving}
                  onClick={() => saveProgress(step, false)}
                >
                  <Save className="h-4 w-4" /> Save Draft
                </Button>
                {step < 5 ? (
                  <Button
                    disabled={saving}
                    onClick={() => saveProgress(step + 1, false)}
                  >
                    Save & Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    disabled={saving}
                    onClick={() => saveProgress(5, true)}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Launch Website & Dashboard
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
