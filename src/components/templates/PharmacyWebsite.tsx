import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ShieldCheck,
  Building2,
  UserCheck,
  ExternalLink,
  Search,
  Pill,
  HeartPulse,
  Baby,
  Stethoscope,
  Sparkles,
  Droplets,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  PublicCatalogue,
  type PublicCatalogueData,
} from "@/components/templates/PublicCatalogue";
import { SiteHeader } from "@/components/templates/SiteHeader";
import { BUILT_IN_TEMPLATES, MANDATORY_DISCLAIMER } from "@/lib/constants";
import { getSiteStrings } from "@/lib/i18n/site-strings";
import { formatInr, safeExternalUrl, safeHexColor } from "@/lib/utils";

export interface PublicSitePayload {
  tenant: {
    id: string;
    name: string;
    slug: string;
    pharmacyType: "retail" | "hospital";
    status: string;
    lastPublishedAt?: string | Date | null;
    customDomain?: string | null;
  };
  details: {
    pharmacyName?: string;
    legalBusinessName?: string;
    email?: string;
    phone?: string;
    whatsappNumber?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    district?: string;
    state?: string;
    pinCode?: string;
    ownerName?: string;
    googleMapsUrl?: string;
    googleMapsEmbedUrl?: string;
    description?: string;
    operatingHours?: { day: string; open: string; close: string; closed: boolean }[];
    hospitalName?: string;
    hospitalAddress?: string;
    hospitalRegistrationDetails?: string;
    hospitalDepartment?: string;
  } | null;
  settings: {
    templateKey?: string;
    websiteTitle?: string;
    websiteDescription?: string;
    logoUrl?: string | null;
    heroImageUrl?: string | null;
    heroHeadline?: string;
    heroSubheadline?: string;
    aboutContent?: string;
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
    language?: "en" | "hi";
    ownerDisplayName?: string;
    ownerPhotoUrl?: string | null;
    showOwnerSection?: boolean;
    shopPhotoUrls?: string[];
    showShopGallery?: boolean;
    showLicenceSection?: boolean;
    showPharmacistSection?: boolean;
    showMedicinePrices?: boolean;
    showStockAvailability?: boolean;
    hospitalVisiblePriceFields?: string[];
    socialLinks?: Record<string, string | undefined>;
  } | null;
  licences: {
    licenceNumber: string;
    licenceType: string;
    holderName: string;
    issuingAuthority: string;
    verificationStatus: string;
  }[];
  pharmacists: {
    fullName: string;
    registrationNumber: string;
    pharmacyCouncil: string;
    verificationStatus: string;
    isPrimary: boolean;
    photoUrl?: string | null;
  }[];
  catalogue: PublicCatalogueData;
}

const VERIFICATION_LABEL: Record<string, string> = {
  not_submitted: "Not Submitted",
  pending_review: "Pending Platform Review",
  verified: "Reviewed on Platform",
  rejected: "Review Rejected",
  expired: "Expired",
  reverification_required: "Reverification Required",
};

const PASTEL_BENTO_CATEGORIES = [
  { label: "Fever & Pain", bg: "bg-sky-50 hover:bg-sky-100", iconBg: "bg-sky-100 text-sky-700", icon: Pill },
  { label: "Wellness & Care", bg: "bg-emerald-50 hover:bg-emerald-100", iconBg: "bg-emerald-100 text-emerald-700", icon: HeartPulse },
  { label: "Devices & Needs", bg: "bg-amber-50 hover:bg-amber-100", iconBg: "bg-amber-100 text-amber-700", icon: Stethoscope },
  { label: "Personal Care", bg: "bg-violet-50 hover:bg-violet-100", iconBg: "bg-violet-100 text-violet-700", icon: Sparkles },
  { label: "Baby & Family", bg: "bg-rose-50 hover:bg-rose-100", iconBg: "bg-rose-100 text-rose-700", icon: Baby },
  { label: "Hydration", bg: "bg-cyan-50 hover:bg-cyan-100", iconBg: "bg-cyan-100 text-cyan-700", icon: Droplets },
];

const PUBLIC_FAQS = [
  {
    q: "Is the stock shown online guaranteed at the counter?",
    a: "The catalogue shows our most recently updated list along with the last-updated date and time. Please call or WhatsApp before visiting to confirm live counter availability.",
  },
  {
    q: "Can I order medicines online or upload prescriptions here?",
    a: "No. This website provides transparent published catalogue information, opening hours, registration details, and direct contact channels only.",
  },
  {
    q: "How often is the public medicine catalogue updated?",
    a: "We update our public medicine list regularly. Whenever the list has not been updated recently, a notice appears above the catalogue.",
  },
  {
    q: "How can I reach the pharmacy directly?",
    a: "Use the Call or WhatsApp buttons in the header or contact section to speak directly with our counter team.",
  },
];

/**
 * Reusable 12-Template Modern, Mobile-Friendly Pharmacy Rendering Engine.
 */
export function PharmacyWebsite({
  data,
  previewOnly = false,
}: {
  data: PublicSitePayload;
  previewOnly?: boolean;
}) {
  const { tenant, details, settings, licences, pharmacists, catalogue } = data;
  const templateKey = settings?.templateKey || "mediheal-emerald";
  const tplDef =
    BUILT_IN_TEMPLATES.find((t) => t.key === templateKey) ||
    BUILT_IN_TEMPLATES[0]!;
  const layout = tplDef.layoutStyle;
  const isHospital = tenant.pharmacyType === "hospital";

  const primary = safeHexColor(settings?.primaryColor, tplDef.defaultPrimaryColor);
  const secondary = safeHexColor(
    settings?.secondaryColor,
    tplDef.defaultSecondaryColor
  );

  const isSerif = layout === "curex-editorial" || settings?.fontFamily === "Georgia";
  const fontFamily = isSerif
    ? "Georgia, Cambria, 'Times New Roman', serif"
    : "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

  const isDarkHeader =
    layout === "dark-institutional" || layout === "curex-editorial";
  const isSharp = layout === "swiss-minimal" || layout === "indigo-sharp";
  const cardRadius = isSharp ? "rounded-none" : "rounded-2xl";
  const btnRadius = isSharp ? "rounded-none" : "rounded-full";

  const name = details?.pharmacyName || settings?.websiteTitle || tenant.name;
  const shortBrand = name.split(" ")[0] || "Pharmacy";
  const phone = details?.phone || "";
  const whatsapp = (details?.whatsappNumber || phone).replace(/[^0-9]/g, "");
  const mapsUrl = safeExternalUrl(details?.googleMapsUrl);
  const fullAddress = [
    details?.addressLine1,
    details?.addressLine2,
    details?.city,
    details?.district,
    details?.state,
    details?.pinCode,
  ]
    .filter(Boolean)
    .join(", ");

  const headline = settings?.heroHeadline || name;
  const subheadline =
    settings?.heroSubheadline ||
    settings?.websiteDescription ||
    "Browse our latest published medicine catalogue, operating hours, and direct contact details.";

  const featuredItem = catalogue.items?.[0] || null;
  const showBentoStrip =
    layout === "mediheal-emerald" ||
    layout === "healkart-bento" ||
    layout === "apex-medcenter";
  const showFaq =
    layout === "healkart-bento" || layout === "apex-medcenter";
  const lang = settings?.language === "hi" ? "hi" : "en";
  const t = getSiteStrings(lang);
  const ownerPhoto = safeExternalUrl(settings?.ownerPhotoUrl || undefined);
  const ownerName = settings?.ownerDisplayName || details?.ownerName || "";
  const showOwner =
    settings?.showOwnerSection !== false && Boolean(ownerPhoto);
  const shopPhotos = (settings?.shopPhotoUrls || [])
    .map((u) => safeExternalUrl(u))
    .filter((u): u is string => Boolean(u));
  const showGallery =
    settings?.showShopGallery !== false && shopPhotos.length > 0;

  const isDemoSite =
    !previewOnly &&
    (tenant.slug === "sharma-medical-agra" ||
      tenant.slug === "city-hospital-pharmacy");

  return (
    <div style={{ fontFamily }} className="min-h-screen bg-[#f8fafc] text-slate-900">
      {isDemoSite && (
        <div className="bg-[#073431] px-4 py-2 text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 text-xs">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold text-white hover:bg-white/20 transition-colors"
            >
              ← Back to IsoPharmacy
            </a>
            <span className="hidden text-emerald-100/80 sm:inline">
              Live Demo Preview ({isHospital ? "Hospital Pharmacy" : "Retail Medical Shop"})
            </span>
          </div>
        </div>
      )}
      {/* Clean interactive header: fixes stuck selection focus & adds mobile drawer */}
      <SiteHeader
        name={name}
        subtitle={
          details?.city
            ? `${details.city}, ${details.state || "UP"}`
            : isHospital
            ? t.hero.hospitalBadge
            : t.hero.retailBadge
        }
        logoUrl={settings?.logoUrl}
        primary={primary}
        phone={phone}
        whatsapp={whatsapp}
        layout={layout}
        isDarkHeader={isDarkHeader}
        isSharp={isSharp}
        language={lang}
        hasGallery={showGallery}
      />

      {/* ================= FLAGSHIP 1: MEDIHEAL EMERALD (Ref #1) ================= */}
      {layout === "mediheal-emerald" && (
        <section
          className="relative overflow-hidden text-white"
          style={{
            background: `linear-gradient(125deg, ${primary} 0%, ${secondary} 100%)`,
          }}
        >
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-20 relative z-10">
            <div className="md:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-50">
                <ShieldCheck className="h-3.5 w-3.5" />
                {details?.city ? `Serving ${details.city}` : "Trusted Community Pharmacy"}
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight leading-tight sm:text-5xl">
                {headline}
              </h1>
              <p className="mt-4 max-w-xl text-sm sm:text-base text-white/85 leading-relaxed">
                {subheadline}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#catalogue"
                  className="inline-flex h-11 items-center rounded-full bg-[#d9f15a] px-6 text-sm font-bold text-[#143025] shadow-sm hover:brightness-95"
                >
                  Browse Catalogue
                </a>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center rounded-full border border-white/40 bg-white/5 px-6 text-sm font-medium text-white hover:bg-white/15"
                  >
                    Directions
                  </a>
                )}
              </div>
              <div className="mt-7 flex items-center gap-3 text-xs text-white/80">
                <span className="rounded-full bg-white/15 px-2.5 py-1 font-semibold text-white">
                  {catalogue.publication ? `${catalogue.publication.itemCount} items published` : "Catalogue live"}
                </span>
                {phone && <span>Call {phone}</span>}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="relative">
                {settings?.heroImageUrl ? (
                  <img
                    src={settings.heroImageUrl}
                    alt={name}
                    className="h-64 sm:h-80 w-full rounded-3xl object-cover shadow-2xl"
                  />
                ) : (
                  <div className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm space-y-3">
                    <div className="text-xs uppercase tracking-wider text-emerald-100/80">
                      Store Hours &amp; Info
                    </div>
                    <div className="text-2xl font-bold">{name}</div>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {fullAddress || "Transparent published medicine stock with direct phone and WhatsApp contact."}
                    </p>
                  </div>
                )}

                {featuredItem && (
                  <a
                    href="#catalogue"
                    className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-slate-900 shadow-xl sm:absolute sm:-bottom-5 sm:left-4 sm:right-4 sm:mt-0"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                        Featured Medicine
                      </div>
                      <div className="truncate text-sm font-bold">{featuredItem.name}</div>
                      <div className="text-xs text-slate-500">
                        {featuredItem.publicPrice != null ? formatInr(featuredItem.publicPrice) : featuredItem.category}
                      </div>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d9f15a] text-[#143025]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Subtle Giant Watermark */}
          <div className="pointer-events-none select-none overflow-hidden text-center font-bold uppercase tracking-widest text-white/[0.06] text-[64px] sm:text-[130px] leading-none -mt-6 -mb-4">
            PHARMACY
          </div>
        </section>
      )}

      {/* ================= FLAGSHIP 2: CUREX EDITORIAL (Ref #2) ================= */}
      {layout === "curex-editorial" && (
        <section
          className="relative overflow-hidden text-white"
          style={{ backgroundColor: primary }}
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 md:grid-cols-12 md:pt-16 md:pb-24 relative z-10">
            <div className="md:col-span-7">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-normal leading-[1.1] tracking-tight">
                {headline}
              </h1>
              <p className="mt-5 max-w-lg text-sm sm:text-base leading-relaxed text-white/80 font-sans">
                {subheadline}
              </p>
              <div className="mt-8 flex flex-wrap gap-3 font-sans">
                <a
                  href="#catalogue"
                  className="inline-flex h-11 items-center rounded-full bg-[#f4dec0] px-6 text-sm font-semibold text-[#1f3932] hover:brightness-95"
                >
                  Browse Catalogue →
                </a>
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex h-11 items-center rounded-full border border-white/30 px-6 text-sm text-white hover:bg-white/10"
                  >
                    {phone}
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="rounded-3xl bg-white p-6 text-slate-900 shadow-2xl font-sans">
                {settings?.heroImageUrl ? (
                  <img
                    src={settings.heroImageUrl}
                    alt={name}
                    className="mb-4 h-44 w-full rounded-2xl object-cover"
                  />
                ) : (
                  <div className="mb-4 flex h-32 items-center justify-center rounded-2xl bg-[#f3f1eb]">
                    <Pill className="h-10 w-10" style={{ color: primary }} />
                  </div>
                )}
                <div className="font-serif text-xl text-slate-900">
                  {featuredItem?.name || name}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {featuredItem
                    ? `${featuredItem.genericName || featuredItem.category}`
                    : "Explore our medicine list, registration details, and opening hours."}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-semibold text-white"
                    style={{ backgroundColor: primary }}
                  >
                    {featuredItem?.publicPrice != null
                      ? formatInr(featuredItem.publicPrice)
                      : "Verified Info"}
                  </span>
                  <a
                    href="#catalogue"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
                    aria-label="Open catalogue"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none select-none overflow-hidden text-center font-serif text-white/[0.12] text-[72px] sm:text-[150px] leading-[0.8] -mb-4">
            {shortBrand}
          </div>
        </section>
      )}

      {/* ================= FLAGSHIP 3: HEALKART BENTO (Ref #3) ================= */}
      {(layout === "healkart-bento" || layout === "apex-medcenter") && (
        <section className="bg-white px-4 pt-5 pb-8 sm:px-6">
          <div
            className="mx-auto max-w-6xl overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-10 md:p-12"
            style={{
              background: `linear-gradient(125deg, ${primary} 0%, ${secondary} 100%)`,
            }}
          >
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                  {isHospital ? <Building2 className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  {isHospital ? details?.hospitalDepartment || "Hospital Pharmacy" : "Trusted Retail Pharmacy"}
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
                  {headline}
                </h1>
                <p className="mt-3 max-w-xl text-sm sm:text-base text-white/85">
                  {subheadline}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="#catalogue"
                    className={`inline-flex h-11 items-center rounded-full px-6 text-sm font-bold shadow-sm ${
                      layout === "apex-medcenter"
                        ? "bg-[#fef08a] text-slate-900"
                        : "bg-[#2dd4bf] text-slate-950"
                    }`}
                  >
                    Browse Medicines →
                  </a>
                  {whatsapp && (
                    <a
                      href={`https://wa.me/${whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-11 items-center rounded-full border border-white/40 bg-white/10 px-6 text-sm font-medium text-white hover:bg-white/20"
                    >
                      WhatsApp Us
                    </a>
                  )}
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75">
                  <span className="text-[10px] uppercase tracking-wider text-white/60">
                    Common Brands
                  </span>
                  <span className="font-semibold text-white">Cipla</span>
                  <span className="font-semibold text-white">Dr. Reddy&apos;s</span>
                  <span className="font-semibold text-white">GSK</span>
                  <span className="font-semibold text-white">Sun Pharma</span>
                </div>
              </div>

              <div className="md:col-span-5">
                {settings?.heroImageUrl ? (
                  <img
                    src={settings.heroImageUrl}
                    alt={name}
                    className="h-60 sm:h-72 w-full rounded-2xl object-cover shadow-xl"
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                      <div className="text-2xl font-bold">
                        {catalogue.publication ? catalogue.publication.itemCount : "Live"}
                      </div>
                      <div className="mt-1 text-xs text-white/80">
                        Published Medicines
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
                      <div className="text-2xl font-bold">
                        {catalogue.publication ? catalogue.publication.itemCount : "Open"}
                      </div>
                      <div className="mt-1 text-xs text-white/80">
                        Medicines Listed
                      </div>
                    </div>
                    <div className="col-span-2 rounded-2xl bg-white p-4 text-slate-900">
                      <div className="text-xs font-semibold text-slate-500">
                        Location
                      </div>
                      <div className="mt-0.5 truncate text-sm font-bold">
                        {fullAddress || details?.city || name}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= OTHER 8 DISTINCT TEMPLATES ================= */}
      {layout === "swiss-minimal" && (
        <section className="border-b-2 border-slate-900 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500">
                PHARMACY INDEX • {details?.city || "INDIA"}
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
                {headline}
              </h1>
              <p className="mt-4 max-w-xl text-base text-slate-600">{subheadline}</p>
            </div>
            <a href="#catalogue" className="inline-flex h-11 items-center justify-center bg-slate-950 px-6 text-sm font-medium text-white">
              View Stock
            </a>
          </div>
        </section>
      )}

      {layout === "dark-institutional" && (
        <section className="bg-slate-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
            <span className="inline-flex items-center gap-1.5 rounded bg-sky-500/20 px-2.5 py-1 text-xs font-medium text-sky-300">
              <Building2 className="h-3.5 w-3.5" />
              {details?.hospitalDepartment || "Institutional Hospital Pharmacy"}
            </span>
            <h1 className="mt-4 max-w-3xl text-3xl font-bold sm:text-5xl">{headline}</h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-300">{subheadline}</p>
            <div className="mt-8 grid gap-3 border-t border-slate-800 pt-6 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-800/70 p-4">
                <div className="text-[11px] uppercase text-slate-400">Hospital</div>
                <div className="mt-1 text-sm font-semibold">{details?.hospitalName || name}</div>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-4">
                <div className="text-[11px] uppercase text-slate-400">Published Stock</div>
                <div className="mt-1 text-sm font-semibold">{catalogue.publication ? `${catalogue.publication.itemCount} items` : "Pending"}</div>
              </div>
              <a href="#catalogue" className="flex flex-col justify-center rounded-lg bg-sky-600 p-4 hover:bg-sky-500">
                <div className="text-[11px] uppercase text-sky-100">Quick Access</div>
                <div className="mt-1 text-sm font-semibold">Browse Catalogue →</div>
              </a>
            </div>
          </div>
        </section>
      )}

      {layout === "airy-sky" && (
        <section className="border-b border-sky-100 bg-gradient-to-b from-sky-50 via-white to-white">
          <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 md:py-20">
            <h1 className="text-3xl font-bold text-slate-900 sm:text-5xl">{headline}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-600">{subheadline}</p>
            <a
              href="#catalogue"
              className="mx-auto mt-7 flex max-w-xl items-center justify-between rounded-full border border-sky-200 bg-white px-5 py-3 text-sm text-slate-500 shadow-sm"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 shrink-0 text-sky-600" />
                Search published medicines...
              </span>
              <span className="shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold text-white" style={{ backgroundColor: primary }}>
                Browse
              </span>
            </a>
          </div>
        </section>
      )}

      {layout === "clinical-blue" && (
        <section className="border-b border-blue-100 bg-blue-50/70">
          <div className="mx-auto max-w-6xl border-l-8 px-6 py-12 sm:px-8 md:py-20" style={{ borderColor: primary }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: primary }}>
              {details?.hospitalDepartment || "Hospital Pharmacy Department"}
            </p>
            <h1 className="mt-2 max-w-3xl text-3xl font-bold text-slate-900 sm:text-5xl">{headline}</h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-700">{subheadline}</p>
            <a href="#catalogue" className="mt-7 inline-flex h-11 items-center rounded-lg px-6 text-sm font-semibold text-white" style={{ backgroundColor: primary }}>
              View Published Stock
            </a>
          </div>
        </section>
      )}

      {layout === "indigo-sharp" && (
        <section style={{ backgroundColor: primary }} className="text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
            <h1 className="max-w-3xl text-3xl font-bold sm:text-5xl">{headline}</h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-indigo-100">{subheadline}</p>
            <a href="#catalogue" className="mt-7 inline-flex h-11 items-center bg-white px-6 text-sm font-bold text-indigo-950">
              Open Medicine Index →
            </a>
          </div>
        </section>
      )}

      {layout === "cyan-wing" && (
        <section className="border-b border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-20">
            <h1 className="max-w-3xl text-3xl font-bold text-slate-900 sm:text-5xl">{headline}</h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-slate-600">{subheadline}</p>
            <a href="#catalogue" className="mt-7 inline-flex h-11 items-center rounded-full px-6 text-sm font-semibold text-white" style={{ backgroundColor: primary }}>
              Browse Medicines
            </a>
          </div>
        </section>
      )}

      {layout === "quick-local" && (
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-16">
            <h1 className="max-w-2xl text-3xl font-bold text-slate-900 sm:text-4xl">{headline}</h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600">{subheadline}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {phone && (
                <a href={`tel:${phone}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <Phone className="h-5 w-5" style={{ color: primary }} />
                  <div><div className="text-xs text-slate-500">Call</div><div className="text-sm font-semibold">{phone}</div></div>
                </a>
              )}
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <MessageCircle className="h-5 w-5" style={{ color: primary }} />
                  <div><div className="text-xs text-slate-500">WhatsApp</div><div className="text-sm font-semibold">Quick Inquiry</div></div>
                </a>
              )}
              <a href="#catalogue" className="flex items-center gap-3 rounded-xl p-4 text-white" style={{ backgroundColor: primary }}>
                <Search className="h-5 w-5" />
                <div><div className="text-xs text-white/80">Catalogue</div><div className="text-sm font-semibold">Check Stock</div></div>
              </a>
            </div>
          </div>
        </section>
      )}

      {layout === "split-emerald" && (
        <section style={{ background: `linear-gradient(125deg, ${primary} 0%, ${secondary} 100%)` }} className="text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-20">
            <div className="md:col-span-7">
              <h1 className="text-3xl font-bold sm:text-5xl">{headline}</h1>
              <p className="mt-4 max-w-xl text-sm sm:text-base text-white/90">{subheadline}</p>
              <a href="#catalogue" className="mt-7 inline-flex h-11 items-center rounded-xl bg-white px-6 text-sm font-semibold" style={{ color: primary }}>
                Browse Catalogue
              </a>
            </div>
            <div className="md:col-span-5">
              {settings?.heroImageUrl ? (
                <img src={settings.heroImageUrl} alt={name} className="h-64 w-full rounded-2xl object-cover shadow-xl" />
              ) : (
                <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
                  <div className="text-2xl font-bold">{catalogue.publication ? `${catalogue.publication.itemCount} Medicines` : "Ready"}</div>
                  <p className="mt-1 text-xs text-white/80">{fullAddress || name}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ================= PASTEL BENTO CATEGORY STRIP (Mobile Horizontal Scroll) ================= */}
      {showBentoStrip && (
        <section className="bg-white border-b border-slate-100 py-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Browse by Category
              </h2>
              <a href="#catalogue" className="text-xs font-semibold hover:underline" style={{ color: primary }}>
                View catalogue →
              </a>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:overflow-visible">
              {PASTEL_BENTO_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <a
                    key={cat.label}
                    href="#catalogue"
                    className={`flex min-w-[132px] shrink-0 flex-col items-center justify-center rounded-2xl p-4 text-center transition-colors ${cat.bg}`}
                  >
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${cat.iconBg}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="mt-2.5 text-xs font-semibold text-slate-800">
                      {cat.label}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Published Medicine Catalogue */}
      <PublicCatalogue
        slug={tenant.slug}
        initialData={catalogue}
        primaryColor={primary}
        showPrices={settings?.showMedicinePrices ?? true}
        showAvailability={settings?.showStockAvailability ?? true}
        isHospital={isHospital}
        hospitalVisibleFields={settings?.hospitalVisiblePriceFields || []}
        previewOnly={previewOnly}
        language={lang}
      />

      {/* About, Owner Portrait & Operating Hours */}
      <section id="about" className="border-t border-slate-200 bg-white py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-12 items-start">
          <div className={showOwner ? "md:col-span-4" : "md:col-span-6"}>
            {showOwner ? (
              <div className={`overflow-hidden border border-slate-200 bg-slate-50 ${cardRadius}`}>
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={ownerPhoto!}
                    alt={ownerName || name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: primary }}>
                    {t.sections.ownerTitle}
                  </div>
                  {ownerName && (
                    <div className="mt-0.5 text-base font-bold text-slate-900">
                      {ownerName}
                    </div>
                  )}
                  <div className="text-xs text-slate-500">{t.sections.ownerRole}</div>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{t.sections.about}</h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {settings?.aboutContent || details?.description || t.sections.aboutFallback}
                </p>
              </div>
            )}
          </div>

          {showOwner && (
            <div className="md:col-span-4">
              <h2 className="text-2xl font-bold text-slate-900">{t.sections.about}</h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {settings?.aboutContent || details?.description || t.sections.aboutFallback}
              </p>
            </div>
          )}

          <div className={`${showOwner ? "md:col-span-4" : "md:col-span-6"} border border-slate-200 bg-slate-50 p-6 ${cardRadius}`}>
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Clock className="h-4 w-4" style={{ color: primary }} /> {t.sections.hours}
            </h3>
            <dl className="mt-4 space-y-2 text-sm">
              {(details?.operatingHours || []).map((row) => (
                <div key={row.day} className="flex items-center justify-between border-b border-slate-200/70 pb-1.5 last:border-0">
                  <dt className="text-slate-600">{t.days[row.day] || row.day}</dt>
                  <dd className="font-medium text-slate-900">
                    {row.closed ? t.sections.closed : `${row.open} - ${row.close}`}
                  </dd>
                </div>
              ))}
              {(!details?.operatingHours || details.operatingHours.length === 0) && (
                <p className="text-slate-500">{t.sections.noHours}</p>
              )}
            </dl>
          </div>
        </div>
      </section>

      {/* Integrated Medical Shop Photos Gallery */}
      {showGallery && (
        <section id="gallery" className="border-t border-slate-200 bg-slate-50 py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">{t.sections.galleryTitle}</h2>
              <p className="mt-1 text-sm text-slate-500">{t.sections.gallerySubtitle}</p>
            </div>
            <div
              className={`grid gap-4 ${
                shopPhotos.length === 1
                  ? "grid-cols-1"
                  : shopPhotos.length === 2
                  ? "sm:grid-cols-2"
                  : "sm:grid-cols-2 lg:grid-cols-3"
              }`}
            >
              {shopPhotos.map((src, idx) => (
                <div
                  key={`${src}-${idx}`}
                  className={`group overflow-hidden border border-slate-200 bg-white shadow-xs ${cardRadius}`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={src}
                      alt={`${name} photo ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Accordion (HealKart Bento & Apex MedCenter) */}
      {showFaq && (
        <section className="border-t border-slate-200 bg-slate-50 py-12 md:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold text-slate-900">
              {t.sections.faqTitle}
            </h2>
            <div className="mt-6 space-y-2.5">
              {PUBLIC_FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-slate-200 bg-white px-5 py-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900">
                    {item.q}
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Licence & Pharmacist Disclosures (DawaQR-inspired Structured Layout) */}
      {(settings?.showLicenceSection !== false || settings?.showPharmacistSection !== false) &&
        (licences.length > 0 || pharmacists.length > 0) && (
          <section id="compliance" className="border-t border-slate-200 bg-[#f8f5ef] py-12 md:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-300/70 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: primary }}>
                    {lang === "hi" ? "आधिकारिक स्व-प्रकटीकरण" : "Official Store Disclosures"}
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                    {lang === "hi" ? "फार्मेसी, लाइसेंस एवं फार्मासिस्ट विवरण" : "Licence, Premises & Pharmacist Details"}
                  </h2>
                </div>
                {data.catalogue.publication?.publishedAt && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    {lang === "hi"
                      ? `स्टॉक अपडेट: ${new Date(data.catalogue.publication.publishedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`
                      : `Stock Updated: ${new Date(data.catalogue.publication.publishedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
                  </span>
                )}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Drug Licence Ledger Card */}
                {settings?.showLicenceSection !== false && licences.length > 0 && (
                  <div className={`overflow-hidden border border-slate-200 bg-white shadow-xs ${cardRadius}`}>
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <ShieldCheck className="h-4 w-4" style={{ color: primary }} />
                        {t.sections.licenceTitle}
                      </h3>
                      <span className="rounded bg-slate-200/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                        {tenant.pharmacyType === "hospital"
                          ? lang === "hi" ? "अस्पताल" : "Hospital"
                          : lang === "hi" ? "रिटेल" : "Retail"}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {licences.map((lic) => (
                        <div key={lic.licenceNumber} className="grid gap-3 p-5 text-sm sm:grid-cols-2">
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              {lang === "hi" ? "लाइसेंस नंबर" : "Licence Number"}
                            </div>
                            <div className="mt-0.5 font-bold tabular-nums text-slate-900">
                              {lic.licenceNumber}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              {lang === "hi" ? "लाइसेंस श्रेणी" : "Licence Type"}
                            </div>
                            <div className="mt-0.5 font-semibold text-slate-800">
                              {lic.licenceType || "-"}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              {lang === "hi" ? "लाइसेंस धारक" : "Licence Holder"}
                            </div>
                            <div className="mt-0.5 font-semibold text-slate-800">
                              {lic.holderName || name}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              {lang === "hi" ? "जारीकर्ता विभाग" : "Issuing Authority"}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-700">
                              {lic.issuingAuthority || (lang === "hi" ? "खाद्य सुरक्षा एवं औषधि प्रशासन" : "Food Safety & Drug Administration")}
                            </div>
                          </div>
                          {fullAddress && (
                            <div className="border-t border-slate-100 pt-3 sm:col-span-2">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                {lang === "hi" ? "लाइसेंस प्राप्त पता" : "Licensed Premises Address"}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-700">{fullAddress}</div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Registered Pharmacist Profile Card */}
                {settings?.showPharmacistSection !== false && pharmacists.length > 0 && (
                  <div className={`overflow-hidden border border-slate-200 bg-white shadow-xs ${cardRadius}`}>
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <UserCheck className="h-4 w-4" style={{ color: primary }} />
                        {t.sections.pharmacistTitle}
                      </h3>
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                        {lang === "hi" ? "नियुक्त" : "On Duty"}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {pharmacists.map((ph) => {
                        const phPhoto = safeExternalUrl(ph.photoUrl || undefined);
                        return (
                          <div key={ph.registrationNumber} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                            {phPhoto ? (
                              <img
                                src={phPhoto}
                                alt={ph.fullName}
                                className="h-24 w-20 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover object-top shadow-xs"
                              />
                            ) : (
                              <div
                                className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl text-2xl font-extrabold text-white"
                                style={{ backgroundColor: primary }}
                              >
                                {ph.fullName.slice(0, 1).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0 flex-1 space-y-2.5 text-sm">
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                  {lang === "hi" ? "फार्मासिस्ट का नाम" : "Pharmacist Name"}
                                </div>
                                <div className="text-base font-bold text-slate-900">{ph.fullName}</div>
                              </div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                <div>
                                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                    {t.sections.regNo}
                                  </div>
                                  <div className="font-bold tabular-nums text-slate-900">
                                    {ph.registrationNumber}
                                  </div>
                                </div>
                                {ph.pharmacyCouncil && (
                                  <div>
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                      {lang === "hi" ? "फार्मेसी काउंसिल" : "Pharmacy Council"}
                                    </div>
                                    <div className="text-xs font-medium text-slate-700">
                                      {ph.pharmacyCouncil}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

      {/* Contact & Visit Us */}
      <section id="contact" className="border-t border-slate-200 bg-white py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
          <div className="space-y-4 text-sm text-slate-700">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: primary }}>
                {lang === "hi" ? "संपर्क और समय" : "Reach The Store"}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">{t.sections.contactTitle}</h2>
            </div>
            {fullAddress && (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primary }} />
                <div>
                  <div className="font-semibold text-slate-900">{t.sections.addressLabel}</div>
                  <p className="text-slate-600">{fullAddress}</p>
                  {mapsUrl && (
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold hover:underline" style={{ color: primary }}>
                      {t.sections.openMaps} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}
            {(details?.operatingHours || []).length > 0 && (
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primary }} />
                <div>
                  <div className="font-semibold text-slate-900">{t.sections.hours}</div>
                  <div className="mt-1 space-y-0.5 text-xs text-slate-600">
                    {(details?.operatingHours || []).slice(0, 7).map((row) => (
                      <div key={row.day} className="flex justify-between gap-4">
                        <span className="font-medium text-slate-700">{row.day}</span>
                        <span>{row.closed ? t.sections.closed : `${row.open} - ${row.close}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-xs font-bold text-slate-900 hover:bg-slate-50"
                >
                  <Phone className="h-3.5 w-3.5" style={{ color: primary }} /> {phone}
                </a>
              )}
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold text-white hover:opacity-90"
                  style={{ backgroundColor: primary }}
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
              )}
            </div>
          </div>
          <div className={`flex min-h-48 flex-col items-center justify-center border border-slate-200 bg-[#f8f5ef] p-6 text-center text-sm text-slate-600 ${cardRadius}`}>
            <MapPin className="h-8 w-8" style={{ color: primary }} />
            <div className="mt-2 font-bold text-slate-900">{name}</div>
            <p className="mt-1 max-w-sm text-xs text-slate-600">{fullAddress || "Location configured in pharmacy details."}</p>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t.sections.openMaps} <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-950 text-slate-400">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row">
            <div className="text-base font-bold text-white">{name}</div>
            <div className="flex flex-wrap gap-6 text-xs">
              <a href="#catalogue" className="hover:text-white">{t.nav.catalogue}</a>
              <a href="#compliance" className="hover:text-white">{t.nav.licences}</a>
              <a href="#contact" className="hover:text-white">{t.nav.contact}</a>
            </div>
          </div>
          <p className="mt-6 border-t border-slate-800 pt-5 text-xs leading-relaxed">
            {lang === "hi" ? t.footer.disclaimerBody : MANDATORY_DISCLAIMER}
          </p>
        </div>
      </footer>
    </div>
  );
}
