import Link from "next/link";
import {
  Layers,
  QrCode,
  Lock,
  Clock,
  ArrowRight,
  Globe,
  SlidersHorizontal,
} from "lucide-react";
import {
  DashboardShowcase,
  TemplateGallerySection,
} from "@/components/landing/LandingShowcase";
import { MandateTicker } from "@/components/landing/MandateTicker";
import { PricingSection, type PublicPlanItem } from "@/components/landing/PricingSection";
import { connectDB } from "@/lib/db";
import { DEFAULT_PLAN_DEFINITIONS } from "@/lib/constants";
import { SubscriptionPlan, SiteOffer } from "@/models";
import { DEFAULT_OFFER } from "@/app/api/public/offers/route";

export const dynamic = "force-dynamic";

async function loadPublicOffers() {
  try {
    await connectDB();
    const docs = await SiteOffer.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (docs.length === 0) return [DEFAULT_OFFER];
    return docs.map((o) => ({
      _id: String(o._id),
      title: o.title,
      badgeText: o.badgeText || "Offer",
      description: o.description || "",
      validUntil: o.validUntil || "",
      ctaLabel: o.ctaLabel || "Claim Offer",
      ctaHref: o.ctaHref || "/register",
      showOnLanding: o.showOnLanding !== false,
      showOnPricing: o.showOnPricing !== false,
    }));
  } catch {
    return [DEFAULT_OFFER];
  }
}

async function loadPublicPlans(): Promise<readonly PublicPlanItem[]> {
  try {
    await connectDB();
    const docs = await SubscriptionPlan.find({ isActive: true })
      .sort({ monthlyPriceInr: 1 })
      .lean();
    if (docs.length === 0) return DEFAULT_PLAN_DEFINITIONS;
    return docs.map((p) => ({
      key: p.key,
      name: p.name,
      badge: p.badge || "",
      isFeatured: Boolean(p.isFeatured),
      description: p.description || "",
      monthlyPriceInr: p.monthlyPriceInr,
      annualPriceInr: p.annualPriceInr,
      features: Array.isArray(p.features) ? p.features : [],
    }));
  } catch {
    return DEFAULT_PLAN_DEFINITIONS;
  }
}

export default async function HomePage() {
  const [livePlans, liveOffers] = await Promise.all([
    loadPublicPlans(),
    loadPublicOffers(),
  ]);
  const landingOffers = liveOffers.filter((o) => o.showOnLanding !== false);
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Scrolling UPFSDA Mandate Banner */}
      <MandateTicker />

      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/brand/isopharmacy-logo.jpg"
              alt="IsoPharmacy"
              className="h-9 sm:h-10 w-auto object-contain mix-blend-multiply"
            />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#dashboard" className="hover:text-[#073431] transition-colors">
              Dashboard
            </a>
            <a href="#features" className="hover:text-[#073431] transition-colors">
              Features
            </a>
            <a href="#templates" className="hover:text-[#073431] transition-colors">
              Templates
            </a>
            <a href="#pricing" className="hover:text-[#073431] transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full bg-[#073431] px-4 sm:px-5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
            >
              Register With Us <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-white">
        {/* Subtle studio atmospheric radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% -10%, rgba(16, 185, 129, 0.14), transparent 70%), radial-gradient(ellipse 40% 35% at 85% 20%, rgba(245, 183, 0, 0.08), transparent 70%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 md:pt-20 md:pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <a
              href="https://isomorphic.in"
              target="_blank"
              rel="noopener noreferrer"
              className="iso-fade-1 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm backdrop-blur transition-all hover:border-[#073431]/30 hover:shadow-md"
            >
              <span>A product by</span>
              <img
                src="/brand/isomorphic-logo.png"
                alt="isomorphic.in"
                className="h-4 w-auto object-contain"
              />
            </a>

            <h1 className="iso-fade-2 mt-7 text-4xl font-extrabold tracking-[-0.035em] text-[#073431] sm:text-6xl md:text-[64px] leading-[1.04]">
              Modern websites &amp; stock portals for pharmacies.
            </h1>

            <div className="iso-fade-2 mt-6 flex justify-center">
              <Link
                href="/mandate"
                className="group inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-[#073431] py-2 pl-2.5 pr-3 text-white shadow-xl shadow-emerald-950/15 ring-1 ring-white/10 transition-all hover:scale-[1.01] hover:shadow-2xl sm:flex-nowrap sm:gap-3.5"
              >
                <span className="inline-flex shrink-0 items-center rounded-full bg-[#dcf5b0] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#073431]">
                  UP Mandate · 01 Oct 2026
                </span>
                <span className="text-xs font-medium text-emerald-50 sm:text-sm">
                  Public website &amp; QR code now required for UP pharmacies
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#073431] transition-transform group-hover:translate-x-0.5">
                  View Order <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>

            <p className="iso-fade-2 mt-5 text-lg font-semibold tracking-tight text-emerald-700 sm:text-xl">
              Live in 30 minutes after you submit your data.
            </p>

            {landingOffers.length > 0 && (
              <div className="iso-fade-2 mt-3 flex flex-wrap justify-center gap-2">
                {landingOffers.slice(0, 2).map((offer) => (
                  <Link
                    key={offer._id}
                    href={offer.ctaHref || "/register"}
                    className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-4 py-1.5 text-xs font-semibold text-[#073431] hover:bg-emerald-100 transition-colors"
                  >
                    <span className="rounded-full bg-[#dcf5b0] px-2 py-0.5 text-[10px] font-bold uppercase text-[#073431]">
                      {offer.badgeText}
                    </span>
                    <span>{offer.title}</span>
                    {offer.validUntil && (
                      <span className="text-emerald-700 font-bold">
                        · Till {offer.validUntil}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}

            <p className="iso-fade-3 mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Give every retail medical shop and hospital pharmacy a branded website in English or Hindi, owner &amp; shop photos, strictly isolated inventory, and published stock snapshots.
            </p>

            <div className="iso-fade-3 mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#073431] px-7 text-sm font-semibold text-white shadow-lg shadow-emerald-950/20 hover:bg-[#0b4541] transition-colors"
              >
                Get Your Pharmacy Website · Register With Us <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sites/sharma-medical-agra"
                className="inline-flex h-12 items-center rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 shadow-xs hover:border-slate-300 hover:bg-slate-50 transition-colors"
              >
                Retail Demo
              </Link>
              <Link
                href="/sites/city-hospital-pharmacy"
                className="inline-flex h-12 items-center rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-800 shadow-xs hover:border-slate-300 hover:bg-slate-50 transition-colors"
              >
                Hospital Demo
              </Link>
            </div>

            {/* Minimal Studio Proof Strip */}
            <div className="iso-fade-3 mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-4 border-t border-slate-200/80 pt-7 sm:grid-cols-4">
              {[
                { value: "20", label: "Distinct Templates" },
                { value: "30 min", label: "Average Go-Live" },
                { value: "EN / हिं", label: "Bilingual Websites" },
                { value: "QR + PDF", label: "Printable Posters" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-lg font-extrabold tracking-tight text-[#073431]">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Dashboard Preview Showcase */}
          <div id="dashboard" className="mt-14 scroll-mt-24">
            <DashboardShowcase />
          </div>
        </div>
      </section>

      {/* Bento Features Grid */}
      <section id="features" className="py-16 md:py-24 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Built for Real Pharmacies
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#073431] sm:text-4xl">
              Everything you need to run a multi-tenant pharmacy SaaS.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Lock,
                tone: "bg-[#dcf5b0] text-[#073431]",
                title: "Strict Tenant Isolation",
                desc: "Every inventory record, file upload, export, and snapshot is strictly isolated to your pharmacy account.",
              },
              {
                icon: Layers,
                tone: "bg-[#a8ded6] text-[#073431]",
                title: "Internal vs. Public Snapshots",
                desc: "Staff update internal stock daily without changing the live website. Owners publish immutable snapshots with rollback.",
              },
              {
                icon: SlidersHorizontal,
                tone: "bg-[#c9c8fb] text-[#073431]",
                title: "Managed Customization",
                desc: "We handle your website template, branding, and domains while keeping your dashboard focused and distraction-free.",
              },
              {
                icon: Globe,
                tone: "bg-[#fbc4c4] text-[#073431]",
                title: "Subdomains & Custom Domains",
                desc: "Launch instantly on *.isomorphic.in or attach a pharmacy's own custom domain with DNS TXT verification.",
              },
              {
                icon: QrCode,
                tone: "bg-[#dcf5b0] text-[#073431]",
                title: "Printable QR Posters",
                desc: "One-click PNG, SVG, and A4 PDF posters linking strictly to each pharmacy's public website.",
              },
              {
                icon: Clock,
                tone: "bg-[#a8ded6] text-[#073431]",
                title: "15 to 30 Min Onboarding",
                desc: "Tailored Retail and Hospital flows with save-and-resume, Excel import/export, and DPDP consent tracking.",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="group rounded-3xl border border-slate-200/80 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${feat.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#073431]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works — Premium Dark Contrast Band */}
      <section className="relative overflow-hidden bg-[#073431] py-20 text-white md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 80% 20%, rgba(220, 245, 176, 0.12), transparent 45%), radial-gradient(circle at 15% 85%, rgba(16, 185, 129, 0.18), transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#dcf5b0]">
              Simple Workflow
            </span>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              From inquiry to live website in 3 steps.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Pick Pharmacy Type",
                desc: "Choose Normal Retail Medical Shop or Hospital Pharmacy. Your onboarding form adapts automatically.",
              },
              {
                step: "02",
                title: "Style, Language & Domain",
                desc: "Select from 20 modern templates, English or Hindi, owner & shop photos, and your own custom domain.",
              },
              {
                step: "03",
                title: "Publish Stock Snapshots",
                desc: "Update daily internal stock privately and publish clean, timestamped medicine catalogues whenever ready.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm transition-colors hover:border-[#dcf5b0]/40 hover:bg-white/[0.09]"
              >
                <div className="inline-flex rounded-full bg-[#dcf5b0]/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[#dcf5b0]">
                  STEP {item.step}
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100/75">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12-Template Interactive Showcase */}
      <section id="templates" className="py-16 md:py-24 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <TemplateGallerySection />
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="border-t border-slate-100 bg-[#f4fbf9] py-16 md:py-24 scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <PricingSection plans={livePlans} offers={liveOffers} />
        </div>
      </section>

      {/* Clean CTA Banner */}
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#073431] p-8 text-white sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold sm:text-3xl">
                Ready to launch your first pharmacy pilot?
              </h2>
              <p className="mt-2 text-sm text-emerald-100/80">
                Create an account in minutes and configure your retail or hospital pharmacy website with full isolation and snapshot control.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#dcf5b0] px-7 text-sm font-bold text-[#073431] hover:brightness-95"
            >
              Register With Us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <img
                src="/brand/isopharmacy-logo.jpg"
                alt="IsoPharmacy"
                className="h-9 w-auto object-contain mix-blend-multiply"
              />
              <div className="flex items-center gap-2 text-xs text-slate-500">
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
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs font-medium text-slate-600">
              <Link href="/login" className="hover:text-[#073431]">
                Sign In
              </Link>
              <Link href="/mandate" className="hover:text-[#073431]">
                UPFSDA Order
              </Link>
              <Link href="/register" className="hover:text-[#073431]">
                Register With Us
              </Link>
              <a href="#templates" className="hover:text-[#073431]">
                Templates
              </a>
            </div>
          </div>

          <p className="mt-8 border-t border-slate-100 pt-6 text-xs leading-relaxed text-slate-500">
            Disclaimer: IsoPharmacy is a multi-tenant website and inventory publication platform. Platform verification is not government approval or certification. Participating pharmacies remain responsible for verifying and meeting all applicable Drugs and Cosmetics Act, state FSDA, and DPDP Act obligations.
          </p>
        </div>
      </footer>
    </div>
  );
}
