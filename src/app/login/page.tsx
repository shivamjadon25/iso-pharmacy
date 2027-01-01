"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MandateTicker } from "@/components/landing/MandateTicker";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          ...(mfaRequired ? { totpCode } : {}),
        }),
      });
      const data = await res.json();
      if (res.status === 202 && data.mfaRequired) {
        setMfaRequired(true);
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }
      const target = data.user?.isSuperAdmin ? "/admin" : "/dashboard";
      // Full navigation ensures the newly set HttpOnly session cookie is guaranteed on the very first request
      window.location.assign(target);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <MandateTicker />
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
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
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Sign in to your account</CardTitle>
            <CardDescription>
              Access your pharmacy owner, staff, or super admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@pharmacy.in"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              {mfaRequired && (
                <div className="space-y-1.5">
                  <Label htmlFor="totpCode">6-Digit Authenticator Code</Label>
                  <Input
                    id="totpCode"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>
              )}
              <Button type="submit" className="w-full" loading={loading}>
                {loading ? "Signing in..." : mfaRequired ? "Verify & Sign In" : "Sign In"}
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-slate-600">
              New pharmacy?{" "}
              <Link href="/register" className="font-medium text-emerald-700 hover:underline">
                Create account &amp; onboard
              </Link>
            </p>
          </CardContent>
        </Card>
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
          <span>Powered by</span>
          <a
            href="https://isomorphic.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center hover:opacity-80 transition-opacity"
          >
            <img
              src="/brand/isomorphic-logo.png"
              alt="isomorphic.in"
              className="h-4 w-auto object-contain"
            />
          </a>
        </p>
        </div>
      </div>
    </div>
  );
}
