"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store, Building2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [pharmacyType, setPharmacyType] = useState<"retail" | "hospital">("retail");
  const [pharmacyName, setPharmacyName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pharmacyType,
          pharmacyName,
          name,
          email,
          phone,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }
      router.push("/onboarding");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to IsoPharmacy
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Register Your Pharmacy</CardTitle>
            <CardDescription>
              Step 1: What type of pharmacy are you registering?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* First onboarding question */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPharmacyType("retail")}
                  className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${
                    pharmacyType === "retail"
                      ? "border-emerald-600 bg-emerald-50/70"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Store className="h-5 w-5 text-emerald-700" />
                    {pharmacyType === "retail" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    )}
                  </div>
                  <div className="mt-2.5 text-sm font-semibold text-slate-900">
                    Normal Retail Medical Shop
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Community pharmacy or standalone medical store.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPharmacyType("hospital")}
                  className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${
                    pharmacyType === "hospital"
                      ? "border-blue-600 bg-blue-50/70"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Building2 className="h-5 w-5 text-blue-700" />
                    {pharmacyType === "hospital" && (
                      <CheckCircle2 className="h-4 w-4 text-blue-700" />
                    )}
                  </div>
                  <div className="mt-2.5 text-sm font-semibold text-slate-900">
                    Hospital Pharmacy
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Institutional hospital pharmacy or department store.
                  </p>
                </button>
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="pharmacyName">
                    {pharmacyType === "hospital" ? "Hospital / Pharmacy Name *" : "Pharmacy / Shop Name *"}
                  </Label>
                  <Input
                    id="pharmacyName"
                    required
                    value={pharmacyName}
                    onChange={(e) => setPharmacyName(e.target.value)}
                    placeholder={
                      pharmacyType === "hospital"
                        ? "City Care Hospital Pharmacy"
                        : "Sharma Medical Store"
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="name">Owner / Responsible Person *</Label>
                  <Input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@pharmacy.in"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="password">Password (min 10 chars, letters + numbers) *</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={10}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating Pharmacy Account..." : "Continue to Guided Setup"}
              </Button>
            </form>

            <p className="mt-4 text-center text-xs text-slate-500">
              Already registered?{" "}
              <Link href="/login" className="font-medium text-emerald-700 hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
