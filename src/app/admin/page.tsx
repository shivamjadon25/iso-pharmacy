"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  ClipboardCheck,
  Globe,
  ShieldCheck,
  CreditCard,
  LifeBuoy,
  FileText,
  LogOut,
  CheckCircle2,
  SlidersHorizontal,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Monitor,
  Smartphone,
  Check,
  ArrowLeft,
  Search,
  RefreshCw,
  Menu,
  X,
  Save,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Bell,
  AlertTriangle,
  Sparkles,
  UserPlus,
  Users,
  Inbox,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleCard } from "@/components/ui/toggle-card";
import { OperatingHoursPicker } from "@/components/ui/operating-hours-picker";
import {
  IsomorphicEyesLoader,
  IsomorphicEyesOverlay,
} from "@/components/ui/isomorphic-loader";
import { BottomToast } from "@/components/ui/bottom-toast";
import {
  PastelBarChart,
  PastelDonutChart,
  PastelKpiCard,
} from "@/components/dashboard/PastelCharts";
import {
  NotificationBell,
  type BellNotificationItem,
} from "@/components/dashboard/NotificationBell";
import { LiveTemplateCard } from "@/components/templates/LiveTemplateCard";
import {
  PharmacyWebsite,
  type PublicSitePayload,
} from "@/components/templates/PharmacyWebsite";
import {
  ADMIN_GRANTABLE_OWNER_FEATURES,
  BUILT_IN_TEMPLATES,
  COLOR_PRESETS,
  HOSPITAL_PRICE_FIELD_OPTIONS,
} from "@/lib/constants";
import { extractApiError, formatDateTime, formatInr } from "@/lib/utils";

type AdminSection =
  | "overview"
  | "inquiries"
  | "tenants"
  | "verifications"
  | "domains"
  | "compliance"
  | "plans"
  | "offers"
  | "tickets"
  | "admins"
  | "audit";

type EditorTab = "template" | "branding" | "details" | "permissions";

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: "bg-[#e0edff] text-[#1d4ed8]",
    contacted: "bg-[#fef4cf] text-[#9b6a00]",
    onboarded: "bg-[#dff7e7] text-[#176c3f]",
    archived: "bg-slate-100 text-slate-600",
    active: "bg-[#dff7e7] text-[#176c3f]",
    verified: "bg-[#dff7e7] text-[#176c3f]",
    resolved: "bg-[#dff7e7] text-[#176c3f]",
    onboarding: "bg-[#fef4cf] text-[#9b6a00]",
    pending: "bg-[#fef4cf] text-[#9b6a00]",
    pending_review: "bg-[#fef4cf] text-[#9b6a00]",
    open: "bg-[#e0edff] text-[#1d4ed8]",
    in_progress: "bg-[#e0edff] text-[#1d4ed8]",
    suspended: "bg-[#ffe1e1] text-[#b42318]",
    rejected: "bg-[#ffe1e1] text-[#b42318]",
    security: "bg-[#ffe1e1] text-[#b42318]",
    warning: "bg-[#fef4cf] text-[#9b6a00]",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

function PlanBadge({ planKey, planName }: { planKey?: string; planName?: string }) {
  const key = (planKey || "basic").toLowerCase();
  const label =
    planName ||
    (key === "standard"
      ? "Standard"
      : key === "premium"
      ? "Hospital Pharmacy"
      : "Basic");
  const cls =
    key === "standard"
      ? "bg-[#e1f885] text-[#073431] border border-[#cde86a]"
      : key === "premium"
      ? "bg-blue-50 text-blue-800 border border-blue-200"
      : "bg-slate-100 text-slate-700 border border-slate-200";
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
}

const SECTION_META: Record<AdminSection, { title: string; subtitle: string }> = {
  overview: {
    title: "Overview",
    subtitle: "Let's check your pharmacy platform today",
  },
  inquiries: {
    title: "Onboarding Inquiries",
    subtitle: "Review incoming requests and onboard pharmacies personally",
  },
  tenants: {
    title: "Pharmacies",
    subtitle: "Manage accounts, templates, and owner permissions",
  },
  verifications: {
    title: "Verifications",
    subtitle: "Review drug licences and pharmacist records",
  },
  domains: {
    title: "Domains",
    subtitle: "Add, edit, and verify subdomains & custom domains",
  },
  compliance: {
    title: "Compliance Rules",
    subtitle: "Configure UP retail and hospital disclosure settings",
  },
  plans: {
    title: "Plans & Pricing",
    subtitle: "Manage SaaS tiers, limits, and custom domain access",
  },
  offers: {
    title: "Promotional Offers",
    subtitle: "Add or pause live offer banners shown on the website & pricing",
  },
  tickets: {
    title: "Help & Support",
    subtitle: "Respond to pharmacy owner and staff requests",
  },
  admins: {
    title: "Super Admins",
    subtitle: "Create and manage platform administrator accounts",
  },
  audit: {
    title: "Audit Logs",
    subtitle: "Immutable history of security and admin actions",
  },
};

export default function SuperAdminPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [section, setSection] = useState<AdminSection>("overview");
  const [prevSection, setPrevSection] = useState<AdminSection>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const goSection = useCallback(
    (next: AdminSection) => {
      if (next !== section) setPrevSection(section);
      setSection(next);
      setSelectedTenantId(null);
      setMobileNavOpen(false);
    },
    [section]
  );
  const [loading, setLoading] = useState(true);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function withBusy<T>(
    label: string,
    fn: () => Promise<T>,
    key?: string
  ): Promise<T> {
    setBusyLabel(label);
    setBusyKey(key || label);
    try {
      return await fn();
    } finally {
      setBusyLabel(null);
      setBusyKey(null);
    }
  }

  const [tenantSearch, setTenantSearch] = useState("");
  const [tenantTypeFilter, setTenantTypeFilter] = useState<"all" | "retail" | "hospital">("all");
  const [planFilter, setPlanFilter] = useState<"all" | "basic" | "standard" | "premium">("all");

  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);
  const [tenantEditor, setTenantEditor] = useState<any>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>("template");
  const [editorSaving, setEditorSaving] = useState(false);
  const [tplFilter, setTplFilter] = useState<"all" | "retail" | "hospital">("all");
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const [newDomainTenantId, setNewDomainTenantId] = useState("");
  const [newDomainHost, setNewDomainHost] = useState("");
  const [newDomainStatus, setNewDomainStatus] = useState<"pending" | "verified">("pending");
  const [newDomainPrimary, setNewDomainPrimary] = useState(true);
  const [editingDomainId, setEditingDomainId] = useState<string | null>(null);
  const [editingDomainHost, setEditingDomainHost] = useState("");
  const [editingDomainStatus, setEditingDomainStatus] = useState<string>("verified");
  const [editingDomainPrimary, setEditingDomainPrimary] = useState(false);

  // Plan editor state
  const [editingPlan, setEditingPlan] = useState<{
    _id: string;
    name: string;
    badge: string;
    isFeatured: boolean;
    description: string;
    monthlyPriceInr: number;
    annualPriceInr: number;
    medicineLimit: number;
    staffLimit: number;
    customDomainAllowed: boolean;
    featuresText: string;
  } | null>(null);

  // Offers management state
  const [offers, setOffers] = useState<any[]>([]);
  const [editingOffer, setEditingOffer] = useState<any | null>(null);
  const [newOffer, setNewOffer] = useState({
    title: "",
    badgeText: "Limited Offer",
    description: "",
    validUntil: "31 March 2027",
    ctaLabel: "Claim Offer",
    ctaHref: "/register",
    showOnLanding: true,
    showOnPricing: true,
  });

  // Plan change draft inside Tenant Editor
  const [planDraft, setPlanDraft] = useState<{
    planKey: string;
    billingCycle: "monthly" | "annual";
    startDate: string;
  }>({
    planKey: "basic",
    billingCycle: "monthly",
    startDate: new Date().toISOString().slice(0, 10),
  });

  // Super Admin & Tenant Owner creation state
  const [superAdmins, setSuperAdmins] = useState<any[]>([]);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", password: "" });
  const [newAdminPwError, setNewAdminPwError] = useState("");
  const [newOwner, setNewOwner] = useState({ name: "", email: "", phone: "", password: "" });
  const [newOwnerPwError, setNewOwnerPwError] = useState("");
  const [showNewOwnerPw, setShowNewOwnerPw] = useState(false);
  const [editingOwner, setEditingOwner] = useState<{
    userId: string;
    name: string;
    email: string;
    phone: string;
    status: "active" | "disabled";
    newPassword: string;
  } | null>(null);
  const [editOwnerPwError, setEditOwnerPwError] = useState("");
  const [showEditOwnerPw, setShowEditOwnerPw] = useState(false);
  const [newTenantPwError, setNewTenantPwError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; slug: string } | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Inquiries & Super Admin Onboard Pharmacy state
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [editingInquiryId, setEditingInquiryId] = useState<string | null>(null);
  const [editingInquiry, setEditingInquiry] = useState<any>(null);
  const [showCreateTenant, setShowCreateTenant] = useState(false);
  const [newTenant, setNewTenant] = useState({
    pharmacyType: "retail" as "retail" | "hospital",
    pharmacyName: "",
    slug: "",
    ownerName: "",
    ownerEmail: "",
    ownerPassword: "",
    phone: "",
    whatsappNumber: "",
    addressLine1: "",
    city: "Agra",
    state: "Uttar Pradesh",
    pinCode: "",
    googleMapsUrl: "",
    language: "en" as "en" | "hi",
    templateKey: "mediheal-emerald",
    logoUrl: "",
    ownerPhotoUrl: "",
    shopPhotosText: "",
    licenceNumber: "",
    pharmacistName: "",
    pharmacistRegNumber: "",
    planKey: "basic" as "basic" | "standard" | "premium",
    billingCycle: "monthly" as "monthly" | "annual",
    inquiryId: "",
  });

  const notify = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401 || res.status === 403) {
        router.push("/login");
        return;
      }
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  const loadSuperAdmins = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    if (res.ok) setSuperAdmins((await res.json()).admins || []);
  }, []);

  const loadInquiries = useCallback(async () => {
    const res = await fetch("/api/admin/inquiries");
    if (res.ok) setInquiries((await res.json()).inquiries || []);
  }, []);

  const loadOffers = useCallback(async () => {
    const res = await fetch("/api/admin/offers");
    if (res.ok) setOffers((await res.json()).offers || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (section === "admins") loadSuperAdmins();
    if (section === "inquiries") loadInquiries();
    if (section === "offers") loadOffers();
  }, [section, loadSuperAdmins, loadInquiries, loadOffers]);

  const openTenantEditor = useCallback(async (tenantId: string) => {
    setSection("tenants");
    setSelectedTenantId(tenantId);
    setEditorTab("template");
    setShowLivePreview(false);
    setTenantEditor(null);
    setMobileNavOpen(false);
    setBusyKey(`open-tenant-${tenantId}`);
    setBusyLabel("Loading pharmacy details...");
    let res: Response;
    try {
      res = await fetch(`/api/admin/tenants/${tenantId}`);
    } finally {
      setBusyKey(null);
      setBusyLabel(null);
    }
    if (res.ok) {
      const json = await res.json();
      if (json.plan) {
        setPlanDraft({
          planKey: json.plan.planKey || "basic",
          billingCycle: json.plan.billingCycle === "annual" ? "annual" : "monthly",
          startDate: json.plan.currentPeriodStart
            ? String(json.plan.currentPeriodStart).slice(0, 10)
            : new Date().toISOString().slice(0, 10),
        });
      }
      setTenantEditor({
        tenant: json.tenant,
        plan: json.plan || null,
        settings: json.settings || {
          templateKey: "mediheal-emerald",
          websiteTitle: json.tenant?.name || "",
          primaryColor: "#216a52",
          secondaryColor: "#144b39",
          fontFamily: "Inter",
          heroHeadline: "",
          heroSubheadline: "",
          aboutContent: "",
          logoUrl: "",
          heroImageUrl: "",
          showLicenceSection: true,
          showPharmacistSection: true,
          showMedicinePrices: true,
          showStockAvailability: true,
          hospitalVisiblePriceFields: [],
        },
        details: json.details || {},
        grantedOwnerFeatureKeys: json.owner?.grantedFeatureKeys || [],
        ownerEmail: json.owner?.user?.email || "",
        owners: json.owners || [],
        domains: json.domains || [],
      });
    } else {
      notify("err", "Could not load pharmacy details.");
      setSelectedTenantId(null);
    }
  }, []);

  async function saveTenantEditor() {
    if (!selectedTenantId || !tenantEditor) return;
    setEditorSaving(true);
    setBusyLabel("Saving pharmacy changes...");
    try {
      const res = await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: {
            templateKey: tenantEditor.settings.templateKey,
            websiteTitle: tenantEditor.settings.websiteTitle,
            heroHeadline: tenantEditor.settings.heroHeadline,
            heroSubheadline: tenantEditor.settings.heroSubheadline,
            aboutContent: tenantEditor.settings.aboutContent,
            logoUrl: tenantEditor.settings.logoUrl || null,
            heroImageUrl: tenantEditor.settings.heroImageUrl || null,
            primaryColor: tenantEditor.settings.primaryColor,
            secondaryColor: tenantEditor.settings.secondaryColor,
            fontFamily: tenantEditor.settings.fontFamily || "Inter",
            language: tenantEditor.settings.language === "hi" ? "hi" : "en",
            ownerDisplayName: tenantEditor.settings.ownerDisplayName || "",
            ownerPhotoUrl: tenantEditor.settings.ownerPhotoUrl || null,
            showOwnerSection: tenantEditor.settings.showOwnerSection !== false,
            shopPhotoUrls: Array.isArray(tenantEditor.settings.shopPhotoUrls)
              ? tenantEditor.settings.shopPhotoUrls.filter(Boolean).slice(0, 6)
              : [],
            showShopGallery: tenantEditor.settings.showShopGallery !== false,
            showLicenceSection: Boolean(tenantEditor.settings.showLicenceSection),
            showPharmacistSection: Boolean(tenantEditor.settings.showPharmacistSection),
            showMedicinePrices: Boolean(tenantEditor.settings.showMedicinePrices),
            showStockAvailability: Boolean(tenantEditor.settings.showStockAvailability),
            hospitalVisiblePriceFields:
              tenantEditor.settings.hospitalVisiblePriceFields || [],
          },
          details: {
            pharmacyName: tenantEditor.details.pharmacyName,
            legalBusinessName: tenantEditor.details.legalBusinessName,
            phone: tenantEditor.details.phone,
            whatsappNumber: tenantEditor.details.whatsappNumber,
            addressLine1: tenantEditor.details.addressLine1,
            city: tenantEditor.details.city,
            district: tenantEditor.details.district,
            state: tenantEditor.details.state,
            pinCode: tenantEditor.details.pinCode,
            googleMapsUrl: tenantEditor.details.googleMapsUrl,
            hospitalName: tenantEditor.details.hospitalName,
            hospitalDepartment: tenantEditor.details.hospitalDepartment,
            hospitalRegistrationDetails:
              tenantEditor.details.hospitalRegistrationDetails,
          },
          grantedOwnerFeatureKeys: tenantEditor.grantedOwnerFeatureKeys,
        }),
      });
      if (res.ok) {
        notify("ok", "Saved website customization and owner permissions.");
        await load();
      } else {
        const d = await res.json();
        notify("err", d.error || "Failed to save changes.");
      }
    } finally {
      setEditorSaving(false);
      setBusyLabel(null);
    }
  }

  async function adminAction(
    payload: Record<string, unknown>,
    successText: string,
    actionKey?: string
  ) {
    await withBusy(
      "Applying changes...",
      async () => {
        const res = await fetch("/api/admin/actions", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          notify("ok", successText);
          await load();
        } else {
          const d = await res.json().catch(() => ({}));
          notify("err", d.error || "Action failed.");
        }
      },
      actionKey || `${String(payload.action || "action")}-${String(payload.domainId || payload.tenantId || payload.resourceId || payload.ticketId || "")}`
    );
  }

  async function updateInquiryStatus(
    inquiryId: string,
    status: "contacted" | "archived" | "new" | "onboarded",
    successMsg: string
  ) {
    await withBusy(
      "Updating inquiry...",
      async () => {
        const res = await fetch("/api/admin/inquiries", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inquiryId, status }),
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) {
          notify("err", d.error || "Could not update inquiry status.");
          return;
        }
        setInquiries((prev) =>
          prev.map((item) => (item.id === inquiryId ? { ...item, status } : item))
        );
        notify("ok", successMsg);
        await load();
      },
      `inq-${status}-${inquiryId}`
    );
  }

  async function handleLogout() {
    await withBusy(
      "Signing out...",
      async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
      },
      "logout"
    );
  }

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4fbf9]">
        <IsomorphicEyesLoader label="Loading IsoPharmacy Admin..." size="lg" />
      </div>
    );
  }

  const primaryNav: { key: AdminSection; label: string; icon: any; badge?: number }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "inquiries", label: "Inquiries", icon: Inbox, badge: data.stats.newInquiries || undefined },
    { key: "tenants", label: "Pharmacies", icon: Building2, badge: data.stats.totalTenants },
    { key: "verifications", label: "Verifications", icon: ClipboardCheck, badge: data.stats.pendingVerifications || undefined },
    { key: "domains", label: "Domains", icon: Globe },
    { key: "plans", label: "Plans", icon: CreditCard },
    { key: "offers", label: "Offers", icon: Sparkles },
  ];

  const secondaryNav: { key: AdminSection; label: string; icon: any; badge?: number }[] = [
    { key: "admins", label: "Super Admins", icon: Users },
    { key: "tickets", label: "Help & Support", icon: LifeBuoy, badge: data.stats.openTickets || undefined },
    { key: "compliance", label: "Compliance", icon: ShieldCheck },
    { key: "audit", label: "Audit Logs", icon: FileText },
  ];

  const filteredTenants = (data.tenants || []).filter((t: any) => {
    const matchesType = tenantTypeFilter === "all" || t.pharmacyType === tenantTypeFilter;
    const matchesPlan = planFilter === "all" || (t.planKey || "basic") === planFilter;
    const q = tenantSearch.trim().toLowerCase();
    const matchesSearch =
      !q || t.name?.toLowerCase().includes(q) || t.slug?.toLowerCase().includes(q);
    return matchesType && matchesPlan && matchesSearch;
  });

  const renderSidebar = () => (
    <div className="flex h-full flex-col rounded-2xl border border-emerald-950/5 bg-white p-4 text-slate-800 shadow-xs lg:rounded-3xl">
      {/* Brand */}
      <div className="flex items-center justify-between px-2 pb-6 pt-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/brand/isopharmacy-icon.jpg"
            alt="IsoPharmacy"
            className="h-9 w-9 rounded-xl border border-slate-100 object-cover"
          />
          <div>
            <div className="text-base font-bold leading-none tracking-tight text-[#073431]">
              IsoPharmacy
            </div>
            <div className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Admin Console
            </div>
          </div>
        </div>
        <button
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </div>
        {primaryNav.map((item) => {
          const Icon = item.icon;
          const active =
            section === item.key && !(selectedTenantId && item.key !== "tenants");
          return (
            <button
              key={item.key}
              onClick={() => goSection(item.key)}
              className={`flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                active
                  ? "bg-[#073431] text-white shadow-sm font-semibold"
                  : "text-slate-600 hover:bg-[#eef7f5] hover:text-[#073431]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-[#eef7f5] text-[#073431]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="px-3 pb-1.5 pt-5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Operations
        </div>

        {secondaryNav.map((item) => {
          const Icon = item.icon;
          const active = section === item.key && !selectedTenantId;
          return (
            <button
              key={item.key}
              onClick={() => goSection(item.key)}
              className={`flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                active
                  ? "bg-[#073431] text-white shadow-sm font-semibold"
                  : "text-slate-600 hover:bg-[#eef7f5] hover:text-[#073431]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-[#eef7f5] text-[#073431]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Logout */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <button
          onClick={handleLogout}
          disabled={busyKey === "logout"}
          className="flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
        >
          {busyKey === "logout" ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          {busyKey === "logout" ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#f4fbf9] text-slate-900 p-0 lg:p-4 lg:gap-5">
      <IsomorphicEyesOverlay open={Boolean(busyLabel)} label={busyLabel || "Working..."} />
      <BottomToast toast={toast} onClose={() => setToast(null)} />

      {/* Permanent Pharmacy Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delete {deleteTarget.name}?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  This will <strong>permanently delete</strong> this pharmacy and all related data: domains (including on Vercel), medicines, internal stock, published snapshots, licences, pharmacists, uploaded files, billing records, and owner accounts that belong to no other pharmacy.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">
                Type <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-red-600">{deleteTarget.slug}</code> to confirm
              </Label>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder={deleteTarget.slug}
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteConfirmText("");
                }}
              >
                Cancel
              </Button>
              <button
                type="button"
                disabled={
                  deleteConfirmText.trim() !== deleteTarget.slug ||
                  busyKey === "delete-tenant"
                }
                onClick={async () => {
                  const target = deleteTarget;
                  await withBusy(
                    `Deleting ${target.name} permanently...`,
                    async () => {
                      const res = await fetch(`/api/admin/tenants/${target.id}`, {
                        method: "DELETE",
                      });
                      const d = await res.json().catch(() => ({}));
                      if (!res.ok) {
                        notify("err", d.error || "Could not delete pharmacy.");
                        return;
                      }
                      setDeleteTarget(null);
                      setDeleteConfirmText("");
                      if (selectedTenantId === target.id) {
                        setSelectedTenantId(null);
                      }
                      notify("ok", `Permanently deleted ${target.name}.`);
                      await load();
                    },
                    "delete-tenant"
                  );
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-red-600 px-5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {busyKey === "delete-tenant" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {busyKey === "delete-tenant" ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Desktop Floating Rounded Dark-Teal Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
        {renderSidebar()}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex p-3 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-64">{renderSidebar()}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 lg:px-2 lg:py-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-[#0b2c2a] shadow-xs lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            {(section !== "overview" || selectedTenantId) && (
              <button
                type="button"
                onClick={() => {
                  if (selectedTenantId) {
                    setSelectedTenantId(null);
                  } else {
                    const target = prevSection === section ? "overview" : prevSection;
                    setPrevSection("overview");
                    setSection(target);
                  }
                }}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {selectedTenantId && tenantEditor
                  ? tenantEditor.tenant.name
                  : SECTION_META[section].title}
              </h1>
              <p className="truncate text-xs text-slate-500">
                {selectedTenantId && tenantEditor
                  ? (() => {
                      const primary = (tenantEditor.domains || []).find(
                        (d: any) => d.isPrimary && d.status === "verified"
                      );
                      return `Customize template, details & owner permissions • ${
                        primary?.hostname || `${tenantEditor.tenant.slug}.pharmacy.isomorphic.in`
                      }`;
                    })()
                  : SECTION_META[section].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {selectedTenantId && tenantEditor ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full bg-white"
                  onClick={() => setSelectedTenantId(null)}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
                <a
                  href={(() => {
                    const primary = (tenantEditor.domains || []).find(
                      (d: any) => d.isPrimary && d.status === "verified"
                    );
                    if (primary?.hostname) return `https://${primary.hostname}`;
                    return `/sites/${tenantEditor.tenant.slug}`;
                  })()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white shadow-xs hover:opacity-90"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Visit Site
                </a>
                <button
                  disabled={editorSaving}
                  onClick={saveTenantEditor}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#e1f885] px-4 text-xs font-bold text-[#0b2c2a] shadow-xs hover:brightness-95 disabled:opacity-60"
                >
                  {editorSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  {editorSaving ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <>
                <div className="relative hidden md:block w-60">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={tenantSearch}
                    onChange={(e) => {
                      setTenantSearch(e.target.value);
                      if (section !== "tenants" && e.target.value.trim()) {
                        setSection("tenants");
                      }
                    }}
                    placeholder="Search pharmacies..."
                    className="h-10 w-full rounded-full border border-slate-200/80 bg-white pl-10 pr-4 text-xs text-slate-800 shadow-xs focus:border-[#0b2c2a] focus:outline-none"
                  />
                </div>
                <NotificationBell
                  unreadCount={
                    (data.stats.newInquiries || 0) +
                    (data.stats.pendingVerifications || 0) +
                    (data.stats.openTickets || 0)
                  }
                  items={[
                    ...(data.stats.newInquiries > 0
                      ? [
                          {
                            id: "new-inquiries",
                            title: `${data.stats.newInquiries} new onboarding inquir${data.stats.newInquiries === 1 ? "y" : "ies"}`,
                            message: "A pharmacy owner submitted details via Get Started. Click to review and onboard.",
                            type: "success" as const,
                            onClick: () => setSection("inquiries"),
                          },
                        ]
                      : []),
                    ...(data.stats.pendingVerifications > 0
                      ? [
                          {
                            id: "pending-verifications",
                            title: `${data.stats.pendingVerifications} pending verification(s)`,
                            message: "Licences or pharmacist records are waiting for your review.",
                            type: "warning" as const,
                            onClick: () => setSection("verifications"),
                          },
                        ]
                      : []),
                    ...(data.stats.openTickets > 0
                      ? [
                          {
                            id: "open-tickets",
                            title: `${data.stats.openTickets} open support ticket(s)`,
                            message: "Pharmacies have sent support requests needing a reply.",
                            type: "info" as const,
                            onClick: () => setSection("tickets"),
                          },
                        ]
                      : []),
                    ...(data.auditLogs || []).slice(0, 6).map((log: any): BellNotificationItem => ({
                      id: String(log._id),
                      title: String(log.action).replace(/\./g, " • "),
                      message: `${log.userEmail || "system"} updated ${log.resource}`,
                      time: log.createdAt,
                      type:
                        log.severity === "security"
                          ? "security"
                          : log.severity === "warning"
                          ? "warning"
                          : "info",
                      onClick: () => setSection("audit"),
                    })),
                  ]}
                />
                <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white py-1 pl-1.5 pr-4 shadow-xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b2c2a] text-xs font-bold text-[#e1f885]">
                    SA
                  </div>
                  <div className="leading-tight">
                    <div className="text-xs font-semibold text-slate-900">
                      Super Admin
                    </div>
                    <div className="text-[10px] text-slate-500">isomorphic.in</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Body */}
        <main className="min-w-0 flex-1 space-y-5 px-3 pb-8 pt-2 sm:px-4 lg:px-2">
          {/* ================= OVERVIEW ================= */}
          {section === "overview" && !selectedTenantId && (
            <div className="space-y-5">
              {/* 4 Pastel KPI Cards inside Crisp White Panel (matching reference!) */}
              <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#073431]">
                    Platform Overview Results
                  </h2>
                  <button
                    onClick={load}
                    disabled={refreshing}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-[#f4fbf9] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                    {refreshing ? "Refreshing..." : "Refresh"}
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <PastelKpiCard
                    tone="lime"
                    icon={<Building2 className="h-4 w-4" />}
                    label="Total Pharmacies"
                    value={data.stats.totalTenants}
                    sub={`${data.stats.activeTenants} live sites`}
                    onClick={() => setSection("tenants")}
                  />
                  <PastelKpiCard
                    tone="teal"
                    icon={<Globe className="h-4 w-4" />}
                    label="Mapped Domains"
                    value={data.domains?.length ?? 0}
                    sub="Subdomains & custom"
                    onClick={() => setSection("domains")}
                  />
                  <PastelKpiCard
                    tone="coral"
                    icon={<AlertTriangle className="h-4 w-4" />}
                    label="Pending Reviews"
                    value={data.stats.pendingVerifications}
                    sub="Licences & pharmacists"
                    onClick={() => setSection("verifications")}
                  />
                  <PastelKpiCard
                    tone="lavender"
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    label="Published Snapshots"
                    value={data.stats.totalPublications}
                    sub="Immutable stock lists"
                    onClick={() => setSection("audit")}
                  />
                </div>
              </div>

              {/* Clean Pastel Charts Row (100% real MongoDB counts!) */}
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <PastelDonutChart
                    title="Pharmacy Status Report"
                    totalLabel={data.stats.totalTenants}
                    segments={[
                      { label: "Active", value: data.stats.activeTenants, color: "#a8ded6" },
                      { label: "Onboarding", value: data.stats.onboardingTenants, color: "#dcf5b0" },
                      { label: "Pending Rev", value: data.stats.pendingVerifications, color: "#fbc4c4" },
                      { label: "Open Tickets", value: data.stats.openTickets, color: "#c9c8fb" },
                    ]}
                  />
                </div>
                <div className="lg:col-span-7">
                  <PastelBarChart
                    title="Platform Activity Overview"
                    items={[
                      { label: "Pharmacies", value: data.stats.totalTenants, color: "#fbc4c4" },
                      { label: "Active", value: data.stats.activeTenants, color: "#d8b4fe" },
                      { label: "Snapshots", value: data.stats.totalPublications, color: "#c5ef86" },
                      { label: "Domains", value: data.domains?.length ?? 0, color: "#8ad3c9" },
                      { label: "Reviews", value: data.stats.pendingVerifications, color: "#f9a8a8" },
                      { label: "Tickets", value: data.stats.openTickets, color: "#b6b4f8" },
                    ]}
                  />
                </div>
              </div>

              {/* Clean Rounded Table Card */}
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-slate-900">
                    Recent Pharmacies
                  </h2>
                  <button
                    onClick={() => setSection("tenants")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#e1f885] px-4 text-xs font-bold text-[#0b2c2a] hover:brightness-95"
                  >
                    Manage All Pharmacies →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="rounded-lg bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                      <tr>
                        <th className="rounded-l-lg px-4 py-3">Pharmacy</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Last Published</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="rounded-r-lg px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(data.tenants || []).slice(0, 6).map((t: any) => (
                        <tr key={t._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-900">{t.name}</div>
                            <div className="text-xs text-slate-500">/sites/{t.slug}</div>
                          </td>
                          <td className="px-4 py-3.5 text-xs capitalize text-slate-600">
                            {t.pharmacyType}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500">
                            {formatDateTime(t.lastPublishedAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusPill status={t.status} />
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <button
                              disabled={busyKey === `open-tenant-${t._id}`}
                              onClick={() => openTenantEditor(t._id)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                            >
                              {busyKey === `open-tenant-${t._id}` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                              )}
                              {busyKey === `open-tenant-${t._id}` ? "Opening..." : "Customize"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= INQUIRIES ================= */}
          {section === "inquiries" && !selectedTenantId && (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#073431]">
                          {inq.pharmacyName}
                        </span>
                        <span className="rounded-full bg-[#eef7f5] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#073431]">
                          {inq.pharmacyType}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        {inq.ownerName} • {inq.phone} • {inq.email}
                      </div>
                      <div className="mt-1 grid gap-x-6 gap-y-1 text-[11px] text-slate-600 sm:grid-cols-2">
                        {inq.addressLine1 && <div><strong>Address:</strong> {inq.addressLine1}, {inq.city}, {inq.state} {inq.pinCode}</div>}
                        {inq.operatingHoursSummary && <div><strong>Hours:</strong> {inq.operatingHoursSummary}</div>}
                        {inq.preferredSubdomain && <div><strong>Subdomain:</strong> {inq.preferredSubdomain}</div>}
                        {inq.preferredTemplateKey && <div><strong>Template:</strong> {inq.preferredTemplateKey}</div>}
                        {inq.licenceNumber && <div><strong>Licence:</strong> {inq.licenceNumber} {inq.licenceHolderName ? `(${inq.licenceHolderName})` : ""}</div>}
                        {inq.pharmacistName && <div><strong>Pharmacist:</strong> {inq.pharmacistName} {inq.pharmacistRegNumber ? `• ${inq.pharmacistRegNumber}` : ""} {inq.publicDisplayConsent ? "• Consent OK" : ""}</div>}
                        {inq.hospitalName && <div><strong>Hospital:</strong> {inq.hospitalName} {inq.hospitalDepartment ? `(${inq.hospitalDepartment})` : ""}</div>}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        Submitted {formatDateTime(inq.createdAt)}
                      </div>
                    </div>
                    <StatusPill status={inq.status} />
                  </div>
                  {inq.message && (
                    <p className="rounded-xl bg-[#f4fbf9] px-3.5 py-2.5 text-xs text-slate-700">
                      {inq.message}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {inq.status !== "onboarded" && (
                      <button
                        onClick={() => {
                          setNewTenant({
                            pharmacyType: inq.pharmacyType,
                            pharmacyName: inq.pharmacyName,
                            slug: inq.preferredSubdomain || "",
                            ownerName: inq.ownerName,
                            ownerEmail: inq.email,
                            ownerPassword: "",
                            phone: inq.phone,
                            whatsappNumber: inq.whatsappNumber || inq.phone,
                            addressLine1: inq.addressLine1 || "",
                            city: inq.city,
                            state: inq.state,
                            pinCode: inq.pinCode || "",
                            googleMapsUrl: inq.googleMapsUrl || "",
                            language: inq.language === "hi" ? "hi" : "en",
                            templateKey:
                              inq.preferredTemplateKey ||
                              (inq.pharmacyType === "hospital"
                                ? "apex-medcenter"
                                : "mediheal-emerald"),
                            logoUrl: "",
                            ownerPhotoUrl: "",
                            shopPhotosText: "",
                            licenceNumber: inq.licenceNumber || "",
                            pharmacistName: inq.pharmacistName || "",
                            pharmacistRegNumber: inq.pharmacistRegNumber || "",
                            planKey:
                              inq.preferredPlanKey ||
                              (inq.pharmacyType === "hospital" ? "premium" : "standard"),
                            billingCycle:
                              inq.preferredBillingCycle === "annual" ? "annual" : "monthly",
                            inquiryId: inq.id,
                          });
                          setShowCreateTenant(true);
                          setSection("tenants");
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Onboard Now
                      </button>
                    )}
                    {inq.status !== "onboarded" && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingInquiryId(editingInquiryId === inq.id ? null : inq.id);
                          setEditingInquiry({ ...inq });
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                    )}
                    {inq.status === "new" && (
                      <button
                        type="button"
                        disabled={busyKey === `inq-contacted-${inq.id}`}
                        onClick={() => updateInquiryStatus(inq.id, "contacted", "Marked as contacted.")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        {busyKey === `inq-contacted-${inq.id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                        {busyKey === `inq-contacted-${inq.id}` ? "Updating..." : "Mark Contacted"}
                      </button>
                    )}
                    {inq.status !== "archived" && inq.status !== "onboarded" && (
                      <button
                        type="button"
                        disabled={busyKey === `inq-archived-${inq.id}`}
                        onClick={() => updateInquiryStatus(inq.id, "archived", "Inquiry archived.")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs text-slate-500 hover:bg-slate-100 disabled:opacity-60"
                      >
                        {busyKey === `inq-archived-${inq.id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                        Archive
                      </button>
                    )}
                  </div>

                  {editingInquiryId === inq.id && editingInquiry && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await withBusy("Saving inquiry changes...", async () => {
                          const res = await fetch("/api/admin/inquiries", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              inquiryId: inq.id,
                              pharmacyType: editingInquiry.pharmacyType,
                              pharmacyName: editingInquiry.pharmacyName,
                              ownerName: editingInquiry.ownerName,
                              email: editingInquiry.email,
                              phone: editingInquiry.phone,
                              whatsappNumber: editingInquiry.whatsappNumber,
                              addressLine1: editingInquiry.addressLine1,
                              city: editingInquiry.city,
                              state: editingInquiry.state,
                              pinCode: editingInquiry.pinCode,
                              operatingHoursSummary: editingInquiry.operatingHoursSummary,
                              preferredSubdomain: editingInquiry.preferredSubdomain,
                              preferredTemplateKey: editingInquiry.preferredTemplateKey,
                              licenceNumber: editingInquiry.licenceNumber,
                              licenceHolderName: editingInquiry.licenceHolderName,
                              pharmacistName: editingInquiry.pharmacistName,
                              pharmacistRegNumber: editingInquiry.pharmacistRegNumber,
                              hospitalName: editingInquiry.hospitalName,
                              hospitalDepartment: editingInquiry.hospitalDepartment,
                              adminNotes: editingInquiry.adminNotes,
                            }),
                          });
                          const d = await res.json().catch(() => ({}));
                          if (!res.ok) {
                            notify("err", d.error || "Could not update inquiry.");
                            return;
                          }
                          setInquiries((prev) =>
                            prev.map((item) =>
                              item.id === inq.id ? { ...item, ...editingInquiry } : item
                            )
                          );
                          setEditingInquiryId(null);
                          notify("ok", "Inquiry updated.");
                        }, `edit-inq-${inq.id}`);
                      }}
                      className="grid gap-3 rounded-2xl border border-slate-200 bg-[#f4fbf9] p-4 sm:grid-cols-3"
                    >
                      <Input placeholder="Pharmacy Name" value={editingInquiry.pharmacyName || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, pharmacyName: e.target.value })} />
                      <Input placeholder="Owner Name" value={editingInquiry.ownerName || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, ownerName: e.target.value })} />
                      <Input type="email" placeholder="Email" value={editingInquiry.email || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, email: e.target.value })} />
                      <Input placeholder="Phone" value={editingInquiry.phone || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, phone: e.target.value })} />
                      <Input placeholder="WhatsApp" value={editingInquiry.whatsappNumber || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, whatsappNumber: e.target.value })} />
                      <Input placeholder="Preferred Subdomain" value={editingInquiry.preferredSubdomain || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, preferredSubdomain: e.target.value })} />
                      <Input placeholder="Address" className="sm:col-span-2" value={editingInquiry.addressLine1 || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, addressLine1: e.target.value })} />
                      <Input placeholder="PIN Code" value={editingInquiry.pinCode || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, pinCode: e.target.value })} />
                      <Input placeholder="City" value={editingInquiry.city || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, city: e.target.value })} />
                      <Input placeholder="State" value={editingInquiry.state || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, state: e.target.value })} />
                      <div className="sm:col-span-3">
                        <Label className="mb-1.5 block text-xs">Operating Hours</Label>
                        <OperatingHoursPicker
                          value={editingInquiry.operatingHoursSummary || ""}
                          onChange={(val) => setEditingInquiry({ ...editingInquiry, operatingHoursSummary: val })}
                        />
                      </div>
                      <Input placeholder="Licence Number" value={editingInquiry.licenceNumber || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, licenceNumber: e.target.value })} />
                      <Input placeholder="Pharmacist Name" value={editingInquiry.pharmacistName || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, pharmacistName: e.target.value })} />
                      <Input placeholder="Pharmacist Reg. No." value={editingInquiry.pharmacistRegNumber || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, pharmacistRegNumber: e.target.value })} />
                      <Input placeholder="Admin Notes" className="sm:col-span-3" value={editingInquiry.adminNotes || ""} onChange={(e) => setEditingInquiry({ ...editingInquiry, adminNotes: e.target.value })} />
                      <div className="sm:col-span-3 flex justify-end gap-2">
                        <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={() => setEditingInquiryId(null)}>
                          Cancel
                        </Button>
                        <button type="submit" disabled={busyKey === `edit-inq-${inq.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white disabled:opacity-60">
                          {busyKey === `edit-inq-${inq.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                          {busyKey === `edit-inq-${inq.id}` ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ))}
              {inquiries.length === 0 && (
                <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 shadow-xs">
                  No onboarding inquiries yet. When a pharmacy clicks Get Started on your website, their request will appear here.
                </div>
              )}
            </div>
          )}

          {/* ================= PHARMACIES TABLE ================= */}
          {section === "tenants" && !selectedTenantId && (
            <div className="space-y-4">
              {showCreateTenant && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-[#073431]">
                        Onboard New Pharmacy
                      </h2>
                      <p className="text-xs text-slate-500">
                        Creates the pharmacy website, owner account, subdomain (auto-attached to Vercel), and active plan.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowCreateTenant(false)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await withBusy("Onboarding pharmacy & registering domain...", async () => {
                        const res = await fetch("/api/admin/tenants", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            ...newTenant,
                            shopPhotoUrls: newTenant.shopPhotosText
                              .split(/\r?\n/)
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .slice(0, 6),
                          }),
                        });
                        const d = await res.json().catch(() => ({}));
                        if (!res.ok) {
                          const parsed = extractApiError(d, "Could not onboard pharmacy.");
                          if (parsed.fieldErrors.ownerPassword) {
                            setNewTenantPwError(parsed.fieldErrors.ownerPassword);
                          }
                          return notify("err", parsed.message);
                        }
                        setNewTenantPwError("");
                        notify("ok", `Onboarded ${d.tenant.name}! Live at ${d.tenant.hostname}`);
                        setShowCreateTenant(false);
                        setNewTenant({
                          pharmacyType: "retail",
                          pharmacyName: "",
                          slug: "",
                          ownerName: "",
                          ownerEmail: "",
                          ownerPassword: "",
                          phone: "",
                          whatsappNumber: "",
                          addressLine1: "",
                          city: "Agra",
                          state: "Uttar Pradesh",
                          pinCode: "",
                          googleMapsUrl: "",
                          language: "en",
                          templateKey: "mediheal-emerald",
                          logoUrl: "",
                          ownerPhotoUrl: "",
                          shopPhotosText: "",
                          licenceNumber: "",
                          pharmacistName: "",
                          pharmacistRegNumber: "",
                          planKey: "basic",
                          billingCycle: "monthly",
                          inquiryId: "",
                        });
                        await load();
                      }, "create-tenant");
                    }}
                    className="grid gap-3 sm:grid-cols-3"
                  >
                    <select
                      value={newTenant.pharmacyType}
                      onChange={(e) =>
                        setNewTenant({ ...newTenant, pharmacyType: e.target.value as "retail" | "hospital" })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="retail">Retail Medical Shop</option>
                      <option value="hospital">Hospital Pharmacy</option>
                    </select>
                    <Input
                      required
                      placeholder="Pharmacy Name *"
                      value={newTenant.pharmacyName}
                      onChange={(e) => setNewTenant({ ...newTenant, pharmacyName: e.target.value })}
                    />
                    <Input
                      placeholder="Subdomain slug (optional)"
                      value={newTenant.slug}
                      onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value })}
                    />
                    <Input
                      required
                      placeholder="Owner Name *"
                      value={newTenant.ownerName}
                      onChange={(e) => setNewTenant({ ...newTenant, ownerName: e.target.value })}
                    />
                    <Input
                      required
                      type="email"
                      placeholder="Owner Email *"
                      value={newTenant.ownerEmail}
                      onChange={(e) => setNewTenant({ ...newTenant, ownerEmail: e.target.value })}
                    />
                    <div className="space-y-1">
                      <Input
                        required
                        type="password"
                        minLength={10}
                        placeholder="Owner Password (10+) *"
                        value={newTenant.ownerPassword}
                        onChange={(e) => {
                          setNewTenantPwError("");
                          setNewTenant({ ...newTenant, ownerPassword: e.target.value });
                        }}
                      />
                      {newTenantPwError && (
                        <p className="text-[11px] font-medium text-red-600">{newTenantPwError}</p>
                      )}
                    </div>
                    <Input
                      placeholder="Phone"
                      value={newTenant.phone}
                      onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
                    />
                    <Input
                      placeholder="City"
                      value={newTenant.city}
                      onChange={(e) => setNewTenant({ ...newTenant, city: e.target.value })}
                    />
                    <select
                      value={newTenant.planKey}
                      onChange={(e) =>
                        setNewTenant({ ...newTenant, planKey: e.target.value as "basic" | "standard" | "premium" })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {(data.plans || []).length > 0 ? (
                        (data.plans || []).map((p: any) => (
                          <option key={p.key} value={p.key}>
                            {p.name} ({formatInr(p.monthlyPriceInr)}/mo + GST{p.badge ? ` · ${p.badge}` : ""})
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="basic">Basic (₹149/mo + GST)</option>
                          <option value="standard">Standard (₹249/mo + GST · Most Picked)</option>
                          <option value="premium">Hospital Pharmacy (₹499/mo + GST)</option>
                        </>
                      )}
                    </select>
                    <select
                      value={newTenant.billingCycle}
                      onChange={(e) =>
                        setNewTenant({ ...newTenant, billingCycle: e.target.value as "monthly" | "annual" })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="monthly">Billing: Monthly</option>
                      <option value="annual">Billing: Yearly (3 Mo Free)</option>
                    </select>
                    <select
                      value={newTenant.language}
                      onChange={(e) =>
                        setNewTenant({ ...newTenant, language: e.target.value as "en" | "hi" })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      <option value="en">Website Language: English</option>
                      <option value="hi">Website Language: हिंदी (Hindi)</option>
                    </select>
                    <select
                      value={newTenant.templateKey}
                      onChange={(e) =>
                        setNewTenant({ ...newTenant, templateKey: e.target.value })
                      }
                      className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {BUILT_IN_TEMPLATES.filter((t) => t.category === newTenant.pharmacyType).map((t) => (
                        <option key={t.key} value={t.key}>
                          Template: {t.name}
                        </option>
                      ))}
                    </select>
                    <Input
                      placeholder="WhatsApp Number"
                      value={newTenant.whatsappNumber}
                      onChange={(e) => setNewTenant({ ...newTenant, whatsappNumber: e.target.value })}
                    />
                    <Input
                      placeholder="Street Address & Landmark"
                      className="sm:col-span-2"
                      value={newTenant.addressLine1}
                      onChange={(e) => setNewTenant({ ...newTenant, addressLine1: e.target.value })}
                    />
                    <Input
                      placeholder="PIN Code"
                      value={newTenant.pinCode}
                      onChange={(e) => setNewTenant({ ...newTenant, pinCode: e.target.value })}
                    />
                    <Input
                      placeholder="Google Maps Link (Optional)"
                      value={newTenant.googleMapsUrl}
                      onChange={(e) => setNewTenant({ ...newTenant, googleMapsUrl: e.target.value })}
                    />
                    <Input
                      placeholder="Logo URL (Optional)"
                      value={newTenant.logoUrl}
                      onChange={(e) => setNewTenant({ ...newTenant, logoUrl: e.target.value })}
                    />
                    <Input
                      placeholder="Owner Photo URL (Optional)"
                      value={newTenant.ownerPhotoUrl}
                      onChange={(e) => setNewTenant({ ...newTenant, ownerPhotoUrl: e.target.value })}
                    />
                    <Input
                      placeholder="Drug Licence No. (Optional)"
                      value={newTenant.licenceNumber}
                      onChange={(e) => setNewTenant({ ...newTenant, licenceNumber: e.target.value })}
                    />
                    <Input
                      placeholder="Pharmacist Name (Optional)"
                      value={newTenant.pharmacistName}
                      onChange={(e) => setNewTenant({ ...newTenant, pharmacistName: e.target.value })}
                    />
                    <Input
                      placeholder="Pharmacist Reg. No. (Optional)"
                      value={newTenant.pharmacistRegNumber}
                      onChange={(e) => setNewTenant({ ...newTenant, pharmacistRegNumber: e.target.value })}
                    />
                    <div className="sm:col-span-3">
                      <Textarea
                        rows={2}
                        placeholder="Medical Shop Photo URLs (optional, one per line, max 6)"
                        value={newTenant.shopPhotosText}
                        onChange={(e) => setNewTenant({ ...newTenant, shopPhotosText: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-3 flex justify-end gap-2">
                      <Button type="button" variant="outline" className="rounded-full" onClick={() => setShowCreateTenant(false)}>
                        Cancel
                      </Button>
                      <button
                        type="submit"
                        disabled={busyKey === "create-tenant"}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#073431] px-6 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                      >
                        {busyKey === "create-tenant" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                        {busyKey === "create-tenant" ? "Onboarding..." : "Create & Onboard Pharmacy"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative w-full max-w-xs">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      value={tenantSearch}
                      onChange={(e) => setTenantSearch(e.target.value)}
                      placeholder="Search pharmacy..."
                      className="h-10 w-full rounded-full border border-slate-200 bg-[#f8faf9] pl-10 pr-4 text-xs focus:border-[#0b2c2a] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setShowCreateTenant((v) => !v)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <Plus className="h-3.5 w-3.5" /> Onboard Pharmacy
                    </button>
                    {(["all", "retail", "hospital"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setTenantTypeFilter(f)}
                      className={`h-9 rounded-full px-4 text-xs font-semibold capitalize transition-colors ${
                        tenantTypeFilter === f
                          ? "bg-[#e1f885] text-[#0b2c2a]"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                {/* Plan Bifurcation Filter Bar */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    By Plan:
                  </span>
                  {([
                    { key: "all", label: `All Plans (${data.tenants?.length || 0})` },
                    { key: "basic", label: `Basic (${data.stats?.planBreakdown?.basic ?? 0})` },
                    { key: "standard", label: `Standard (${data.stats?.planBreakdown?.standard ?? 0})` },
                    { key: "premium", label: `Hospital (${data.stats?.planBreakdown?.premium ?? 0})` },
                  ] as const).map((pf) => (
                    <button
                      key={pf.key}
                      type="button"
                      onClick={() => setPlanFilter(pf.key)}
                      className={`h-8 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                        planFilter === pf.key
                          ? "bg-[#073431] text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {pf.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="rounded-l-lg px-4 py-3">Pharmacy</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Last Published</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="rounded-r-lg px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTenants.map((t: any) => (
                      <tr key={t._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900">{t.name}</div>
                          <div className="text-xs text-slate-500">/sites/{t.slug}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col items-start gap-1">
                            <div className="flex items-center gap-1.5">
                              <PlanBadge planKey={t.planKey} planName={t.planName} />
                              <span className="text-[10px] font-semibold uppercase text-slate-400">
                                {t.billingCycle === "annual" ? "Yearly" : "Monthly"}
                              </span>
                            </div>
                            {t.planEndDate && (
                              <span
                                className={`text-[10px] font-medium ${
                                  t.isPlanExpired
                                    ? "text-red-600 font-bold"
                                    : typeof t.daysRemaining === "number" && t.daysRemaining <= 7
                                    ? "text-amber-700 font-semibold"
                                    : "text-slate-500"
                                }`}
                              >
                                {t.planStartDate
                                  ? `${new Date(t.planStartDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} → `
                                  : ""}
                                {new Date(t.planEndDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}
                                {t.isPlanExpired
                                  ? " (Expired)"
                                  : typeof t.daysRemaining === "number"
                                  ? ` (${t.daysRemaining}d left)`
                                  : ""}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs capitalize text-slate-600">
                          {t.pharmacyType}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {formatDateTime(t.lastPublishedAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusPill status={t.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                          <button
                            disabled={busyKey === `open-tenant-${t._id}`}
                            onClick={() => openTenantEditor(t._id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#e1f885] px-3.5 text-xs font-bold text-[#0b2c2a] hover:brightness-95 disabled:opacity-60"
                          >
                            {busyKey === `open-tenant-${t._id}` ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                            )}
                            {busyKey === `open-tenant-${t._id}` ? "Opening..." : "Customize"}
                          </button>
                          {t.status !== "active" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-full"
                              loading={busyKey === `tenant_status-${t._id}`}
                              onClick={() =>
                                adminAction(
                                  { action: "tenant_status", tenantId: t._id, status: "active" },
                                  "Pharmacy activated."
                                )
                              }
                            >
                              Activate
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="rounded-full text-red-600 hover:bg-red-50"
                              loading={busyKey === `tenant_status-${t._id}`}
                              onClick={() =>
                                adminAction(
                                  {
                                    action: "tenant_status",
                                    tenantId: t._id,
                                    status: "suspended",
                                    reason: "Admin review",
                                  },
                                  "Pharmacy suspended."
                                )
                              }
                            >
                              Suspend
                            </Button>
                          )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="rounded-full text-red-600 hover:bg-red-50"
                              onClick={() => {
                                setDeleteConfirmText("");
                                setDeleteTarget({
                                  id: t._id,
                                  name: t.name,
                                  slug: t.slug,
                                });
                              }}
                              title="Delete pharmacy permanently"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          )}

          {/* ================= CUSTOMIZE & PERMISSIONS WORKSPACE ================= */}
          {selectedTenantId && (
            <div className="space-y-5">
              {!tenantEditor ? (
                <div className="rounded-2xl bg-white p-12 text-center text-sm text-slate-500 shadow-xs">
                  Loading pharmacy configuration...
                </div>
              ) : (
                <>
                  {/* Always-visible Live Site Bar inside Tenant Workspace */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-[#eef7f5] px-5 py-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        Live Pharmacy URL
                      </div>
                      <div className="truncate text-sm font-semibold text-[#073431]">
                        {(() => {
                          const primary = (tenantEditor.domains || []).find(
                            (d: any) => d.isPrimary && d.status === "verified"
                          );
                          return primary?.hostname
                            ? `https://${primary.hostname}`
                            : `/sites/${tenantEditor.tenant.slug}`;
                        })()}
                      </div>
                    </div>
                    <a
                      href={(() => {
                        const primary = (tenantEditor.domains || []).find(
                          (d: any) => d.isPrimary && d.status === "verified"
                        );
                        return primary?.hostname
                          ? `https://${primary.hostname}`
                          : `/sites/${tenantEditor.tenant.slug}`;
                      })()}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Visit Website
                    </a>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {([
                      ["template", "Template & Preview"],
                      ["branding", "Branding & Visibility"],
                      ["details", "Pharmacy Details"],
                      [
                        "permissions",
                        `Owner Permissions (${tenantEditor.grantedOwnerFeatureKeys.length}/${ADMIN_GRANTABLE_OWNER_FEATURES.length})`,
                      ],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setEditorTab(key)}
                        className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                          editorTab === key
                            ? "bg-[#0b2c2a] text-[#e1f885] shadow-sm"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Active Plan, Start/Expiry Dates, Change & Renew */}
                  {tenantEditor.plan && (
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="font-semibold text-slate-500">Current Plan:</span>
                          <PlanBadge planKey={tenantEditor.plan.planKey} planName={tenantEditor.plan.name} />
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                            {tenantEditor.plan.billingCycle === "annual" ? "Yearly" : "Monthly"}
                          </span>
                          {tenantEditor.plan.isExpired ? (
                            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                              Expired
                            </span>
                          ) : typeof tenantEditor.plan.daysRemaining === "number" ? (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                tenantEditor.plan.daysRemaining <= 7
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {tenantEditor.plan.daysRemaining} days left
                            </span>
                          ) : null}
                          <span className="text-slate-400">•</span>
                          <span>
                            Start:{" "}
                            <strong>
                              {tenantEditor.plan.currentPeriodStart
                                ? new Date(tenantEditor.plan.currentPeriodStart).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                                : "Not set"}
                            </strong>
                          </span>
                          <span className="text-slate-400">→</span>
                          <span>
                            Expires:{" "}
                            <strong>
                              {tenantEditor.plan.currentPeriodEnd
                                ? new Date(tenantEditor.plan.currentPeriodEnd).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                                : "Not set"}
                            </strong>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busyKey === `renew-mo-${selectedTenantId}`}
                            onClick={async () => {
                              await adminAction(
                                { action: "tenant_renew_plan", tenantId: selectedTenantId, billingCycle: "monthly" },
                                "Plan renewed for 1 month (+30 days).",
                                `renew-mo-${selectedTenantId}`
                              );
                              await openTenantEditor(selectedTenantId!);
                            }}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                          >
                            {busyKey === `renew-mo-${selectedTenantId}` && <Loader2 className="h-3 w-3 animate-spin" />}
                            Renew +1 Mo
                          </button>
                          <button
                            type="button"
                            disabled={busyKey === `renew-yr-${selectedTenantId}`}
                            onClick={async () => {
                              await adminAction(
                                { action: "tenant_renew_plan", tenantId: selectedTenantId, billingCycle: "annual" },
                                "Plan renewed for 1 year (+365 days).",
                                `renew-yr-${selectedTenantId}`
                              );
                              await openTenantEditor(selectedTenantId!);
                            }}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#e1f885] px-3 text-[11px] font-bold text-[#073431] hover:brightness-95 disabled:opacity-60"
                          >
                            {busyKey === `renew-yr-${selectedTenantId}` && <Loader2 className="h-3 w-3 animate-spin" />}
                            Renew +1 Yr
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-end gap-2.5 border-t border-slate-100 pt-3">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-slate-500">Change Plan</Label>
                          <select
                            value={planDraft.planKey}
                            onChange={(e) => setPlanDraft({ ...planDraft, planKey: e.target.value })}
                            className="h-8 rounded-full border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800"
                          >
                            {(data.plans || []).map((p: any) => (
                              <option key={p.key} value={p.key}>
                                {p.name} ({formatInr(p.monthlyPriceInr)}/mo · {formatInr(p.annualPriceInr)}/yr)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-slate-500">Billing Cycle</Label>
                          <select
                            value={planDraft.billingCycle}
                            onChange={(e) =>
                              setPlanDraft({ ...planDraft, billingCycle: e.target.value as "monthly" | "annual" })
                            }
                            className="h-8 rounded-full border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800"
                          >
                            <option value="monthly">Monthly (+30 days)</option>
                            <option value="annual">Yearly (+365 days)</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-slate-500">Start Date</Label>
                          <input
                            type="date"
                            value={planDraft.startDate}
                            onChange={(e) => setPlanDraft({ ...planDraft, startDate: e.target.value })}
                            className="h-8 rounded-full border border-slate-300 bg-white px-3 text-xs text-slate-800"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={busyKey === `change-plan-${selectedTenantId}`}
                          onClick={async () => {
                            await adminAction(
                              {
                                action: "tenant_change_plan",
                                tenantId: selectedTenantId,
                                planKey: planDraft.planKey,
                                billingCycle: planDraft.billingCycle,
                                startDate: planDraft.startDate,
                              },
                              "Plan, billing cycle & expiry updated.",
                              `change-plan-${selectedTenantId}`
                            );
                            await openTenantEditor(selectedTenantId!);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                        >
                          {busyKey === `change-plan-${selectedTenantId}` && <Loader2 className="h-3 w-3 animate-spin" />}
                          Apply Plan
                        </button>
                      </div>
                    </div>
                  )}

                  {editorTab === "template" && (
                    <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="text-sm text-slate-600">
                          Active:{" "}
                          <strong className="text-slate-900">
                            {BUILT_IN_TEMPLATES.find(
                              (t) => t.key === tenantEditor.settings.templateKey
                            )?.name || tenantEditor.settings.templateKey}
                          </strong>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {(["all", "retail", "hospital"] as const).map((f) => (
                            <button
                              key={f}
                              onClick={() => setTplFilter(f)}
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                tplFilter === f
                                  ? "bg-[#e1f885] text-[#0b2c2a]"
                                  : "border border-slate-200 bg-white text-slate-600"
                              }`}
                            >
                              {f === "all" ? "All (12)" : f === "retail" ? "Retail (6)" : "Hospital (6)"}
                            </button>
                          ))}
                          <Button
                            size="sm"
                            variant={showLivePreview ? "default" : "outline"}
                            className="rounded-full"
                            onClick={() => setShowLivePreview((v) => !v)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            {showLivePreview ? "Hide Preview" : "Live Preview"}
                          </Button>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {BUILT_IN_TEMPLATES.filter(
                          (tpl) => tplFilter === "all" || tpl.category === tplFilter
                        ).map((tpl) => (
                          <LiveTemplateCard
                            key={tpl.key}
                            template={tpl}
                            selected={tenantEditor.settings.templateKey === tpl.key}
                            onClick={() =>
                              setTenantEditor({
                                ...tenantEditor,
                                settings: {
                                  ...tenantEditor.settings,
                                  templateKey: tpl.key,
                                  primaryColor: tpl.defaultPrimaryColor,
                                  secondaryColor: tpl.defaultSecondaryColor,
                                  fontFamily: tpl.defaultFontFamily,
                                },
                              })
                            }
                          />
                        ))}
                      </div>

                      {showLivePreview && (
                        <div className="overflow-hidden rounded-2xl border border-slate-300 bg-slate-200/70">
                          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 text-xs">
                            <span className="font-semibold text-slate-700">
                              Live Preview: {tenantEditor.settings.templateKey}
                            </span>
                            <div className="flex gap-1 rounded-full border border-slate-200 p-0.5">
                              <button
                                onClick={() => setPreviewDevice("desktop")}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                                  previewDevice === "desktop" ? "bg-[#0b2c2a] text-[#e1f885]" : "text-slate-600"
                                }`}
                              >
                                <Monitor className="h-3.5 w-3.5" /> Desktop
                              </button>
                              <button
                                onClick={() => setPreviewDevice("mobile")}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                                  previewDevice === "mobile" ? "bg-[#0b2c2a] text-[#e1f885]" : "text-slate-600"
                                }`}
                              >
                                <Smartphone className="h-3.5 w-3.5" /> Mobile
                              </button>
                            </div>
                          </div>
                          <div className="flex max-h-[580px] justify-center overflow-auto p-4">
                            <div className={`w-full overflow-hidden rounded-xl border bg-white shadow-lg ${previewDevice === "mobile" ? "max-w-[390px]" : "max-w-full"}`}>
                              <PharmacyWebsite
                                previewOnly
                                data={{
                                  tenant: {
                                    id: tenantEditor.tenant._id,
                                    name: tenantEditor.tenant.name,
                                    slug: tenantEditor.tenant.slug,
                                    pharmacyType: tenantEditor.tenant.pharmacyType,
                                    status: tenantEditor.tenant.status,
                                  },
                                  details: tenantEditor.details,
                                  settings: tenantEditor.settings,
                                  licences: [],
                                  pharmacists: [],
                                  catalogue: {
                                    publication: {
                                      id: "preview",
                                      version: 1,
                                      publishedAt: new Date().toISOString(),
                                      publishedByName: "Preview",
                                      itemCount: 3,
                                      inStockCount: 3,
                                    },
                                    categories: ["Pain & Fever", "Allergy"],
                                    items: [
                                      { name: "Paracetamol 500mg", genericName: "Paracetamol", manufacturer: "GSK", strength: "500mg", packSize: "15 Tabs", category: "Pain & Fever", availability: "in_stock", publicPrice: 32 },
                                      { name: "Cetirizine 10mg", genericName: "Cetirizine HCl", manufacturer: "Dr. Reddy's", strength: "10mg", packSize: "10 Tabs", category: "Allergy", availability: "low_stock", publicPrice: 22 },
                                      { name: "ORS Sachet", genericName: "Oral Rehydration Salts", manufacturer: "FDC", strength: "21.8g", packSize: "1 Sachet", category: "Hydration", availability: "in_stock", publicPrice: 23 },
                                    ],
                                    total: 3,
                                    page: 1,
                                    limit: 24,
                                    totalPages: 1,
                                    isStale: false,
                                  },
                                } as PublicSitePayload}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {editorTab === "branding" && (
                    <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-6">
                      <div className="space-y-2">
                        <Label>Color Palette</Label>
                        <div className="flex flex-wrap gap-2">
                          {COLOR_PRESETS.map((p) => {
                            const active =
                              tenantEditor.settings.primaryColor?.toLowerCase() ===
                              p.primary.toLowerCase();
                            return (
                              <button
                                key={p.name}
                                type="button"
                                onClick={() =>
                                  setTenantEditor({
                                    ...tenantEditor,
                                    settings: { ...tenantEditor.settings, primaryColor: p.primary, secondaryColor: p.secondary },
                                  })
                                }
                                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                                  active ? "border-[#0b2c2a] bg-[#0b2c2a] text-white" : "border-slate-200 bg-white text-slate-700"
                                }`}
                              >
                                <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ backgroundColor: p.primary }} />
                                {p.name}
                                {active && <Check className="h-3 w-3" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label>Website Language</Label>
                          <select
                            value={tenantEditor.settings.language === "hi" ? "hi" : "en"}
                            onChange={(e) =>
                              setTenantEditor({
                                ...tenantEditor,
                                settings: {
                                  ...tenantEditor.settings,
                                  language: e.target.value as "en" | "hi",
                                },
                              })
                            }
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                          >
                            <option value="en">English</option>
                            <option value="hi">हिंदी (Hindi - Complete Website)</option>
                          </select>
                        </div>
                        <div className="space-y-1.5"><Label>Website Title</Label><Input value={tenantEditor.settings.websiteTitle || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, websiteTitle: e.target.value } })} /></div>
                        <div className="space-y-1.5"><Label>Primary Color (Hex)</Label><Input value={tenantEditor.settings.primaryColor || "#216a52"} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, primaryColor: e.target.value } })} /></div>
                        <div className="space-y-1.5"><Label>Logo URL</Label><Input value={tenantEditor.settings.logoUrl || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, logoUrl: e.target.value } })} placeholder="https://..." /></div>
                        <div className="space-y-1.5"><Label>Hero Image URL</Label><Input value={tenantEditor.settings.heroImageUrl || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, heroImageUrl: e.target.value } })} placeholder="https://..." /></div>
                        <div className="space-y-1.5"><Label>Owner Display Name</Label><Input value={tenantEditor.settings.ownerDisplayName || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, ownerDisplayName: e.target.value } })} placeholder="Owner name on website" /></div>
                        <div className="space-y-1.5"><Label>Owner Photo URL</Label><Input value={tenantEditor.settings.ownerPhotoUrl || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, ownerPhotoUrl: e.target.value } })} placeholder="https://..." /></div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label>Medical Shop Photos (URLs, one per line, max 6)</Label>
                          <Textarea
                            rows={3}
                            value={(tenantEditor.settings.shopPhotoUrls || []).join("\n")}
                            onChange={(e) =>
                              setTenantEditor({
                                ...tenantEditor,
                                settings: {
                                  ...tenantEditor.settings,
                                  shopPhotoUrls: e.target.value
                                    .split(/\r?\n/)
                                    .map((line) => line.trim())
                                    .filter(Boolean)
                                    .slice(0, 6),
                                },
                              })
                            }
                            placeholder={"https://example.com/shop-front.jpg\nhttps://example.com/counter.jpg"}
                          />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2"><Label>Hero Headline</Label><Input value={tenantEditor.settings.heroHeadline || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, heroHeadline: e.target.value } })} /></div>
                        <div className="space-y-1.5 sm:col-span-2"><Label>About Content</Label><Textarea value={tenantEditor.settings.aboutContent || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, settings: { ...tenantEditor.settings, aboutContent: e.target.value } })} /></div>
                      </div>

                      <div className="grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                        {([
                          ["showOwnerSection", "Owner Photo", "Show owner portrait on site"],
                          ["showShopGallery", "Shop Photo Gallery", "Show medical shop photos"],
                          ["showLicenceSection", "Licence Section", "Show drug licence info"],
                          ["showPharmacistSection", "Pharmacist Section", "Show consented pharmacist"],
                          ["showMedicinePrices", "Medicine Prices", "Show MRP / patient prices"],
                          ["showStockAvailability", "Stock Badges", "Show published stock tags"],
                        ] as const).map(([key, label, desc]) => (
                          <ToggleCard
                            key={key}
                            accent="emerald"
                            checked={
                              key === "showOwnerSection" || key === "showShopGallery"
                                ? tenantEditor.settings[key] !== false
                                : Boolean(tenantEditor.settings[key])
                            }
                            label={label}
                            description={desc}
                            onChange={(next) =>
                              setTenantEditor({
                                ...tenantEditor,
                                settings: { ...tenantEditor.settings, [key]: next },
                              })
                            }
                          />
                        ))}
                      </div>

                      {tenantEditor.tenant?.pharmacyType === "hospital" && (
                        <div className="space-y-2 border-t border-slate-100 pt-5">
                          <Label>Hospital Public Price Disclosure Fields</Label>
                          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                            {HOSPITAL_PRICE_FIELD_OPTIONS.map((opt) => (
                              <ToggleCard
                                key={opt.key}
                                accent="blue"
                                checked={(tenantEditor.settings.hospitalVisiblePriceFields || []).includes(opt.key)}
                                label={opt.label}
                                onChange={(next) => {
                                  const s = new Set<string>(tenantEditor.settings.hospitalVisiblePriceFields || []);
                                  if (next) s.add(opt.key);
                                  else s.delete(opt.key);
                                  setTenantEditor({
                                    ...tenantEditor,
                                    settings: { ...tenantEditor.settings, hospitalVisiblePriceFields: Array.from(s) },
                                  });
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {editorTab === "details" && (
                    <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5"><Label>Pharmacy Name</Label><Input value={tenantEditor.details.pharmacyName || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, pharmacyName: e.target.value } })} /></div>
                      <div className="space-y-1.5"><Label>Legal Business Name</Label><Input value={tenantEditor.details.legalBusinessName || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, legalBusinessName: e.target.value } })} /></div>
                      <div className="space-y-1.5"><Label>Phone</Label><Input value={tenantEditor.details.phone || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, phone: e.target.value } })} /></div>
                      <div className="space-y-1.5"><Label>WhatsApp Number</Label><Input value={tenantEditor.details.whatsappNumber || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, whatsappNumber: e.target.value } })} /></div>
                      <div className="space-y-1.5 sm:col-span-2"><Label>Street Address</Label><Input value={tenantEditor.details.addressLine1 || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, addressLine1: e.target.value } })} /></div>
                      <div className="space-y-1.5"><Label>City</Label><Input value={tenantEditor.details.city || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, city: e.target.value } })} /></div>
                      <div className="space-y-1.5"><Label>PIN Code</Label><Input value={tenantEditor.details.pinCode || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, pinCode: e.target.value } })} /></div>
                      <div className="space-y-1.5 sm:col-span-2"><Label>Google Maps URL</Label><Input value={tenantEditor.details.googleMapsUrl || ""} onChange={(e) => setTenantEditor({ ...tenantEditor, details: { ...tenantEditor.details, googleMapsUrl: e.target.value } })} /></div>
                    </div>
                  )}

                  {editorTab === "permissions" && (
                    <div className="space-y-5">
                      {/* Tenant Owner Accounts List & Add Form */}
                      <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-4">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Owner Accounts for {tenantEditor.tenant?.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Create a new owner account (or link an existing pharmacy user email) to manage this pharmacy&apos;s medicines and stock.
                          </p>
                        </div>

                        <div className="space-y-2">
                          {(tenantEditor.owners || []).map((o: any) => {
                            const uid = String(o.user?._id || "");
                            const isEditing = editingOwner?.userId === uid && uid.length > 0;
                            return (
                              <div
                                key={o.membershipId}
                                className="rounded-xl border border-slate-100 bg-[#f4fbf9] px-4 py-3 text-xs space-y-3"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="font-semibold text-[#073431]">
                                      {o.user?.name || "Owner"}
                                    </div>
                                    <div className="text-slate-500">
                                      {o.user?.email}
                                      {o.user?.phone ? ` · ${o.user.phone}` : ""}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <StatusPill status={o.user?.status === "disabled" ? "suspended" : o.status || "active"} />
                                    {uid && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditOwnerPwError("");
                                            setShowEditOwnerPw(false);
                                            setEditingOwner(
                                              isEditing
                                                ? null
                                                : {
                                                    userId: uid,
                                                    name: o.user?.name || "",
                                                    email: o.user?.email || "",
                                                    phone: o.user?.phone || "",
                                                    status: o.user?.status === "disabled" ? "disabled" : "active",
                                                    newPassword: "",
                                                  }
                                            );
                                          }}
                                          className="inline-flex h-7 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-[#073431] hover:bg-slate-50"
                                        >
                                          <Pencil className="h-3 w-3" /> {isEditing ? "Cancel" : "Edit"}
                                        </button>
                                        <button
                                          type="button"
                                          disabled={busyKey === `remove-owner-${uid}`}
                                          onClick={async () => {
                                            if (!window.confirm(`Remove ${o.user?.email || "this owner"} from ${tenantEditor.tenant?.name}?`)) return;
                                            await withBusy("Removing owner...", async () => {
                                              const res = await fetch(`/api/admin/tenants/${selectedTenantId}/users/${uid}`, {
                                                method: "DELETE",
                                              });
                                              const d = await res.json().catch(() => ({}));
                                              if (!res.ok) return notify("err", extractApiError(d, "Could not remove owner.").message);
                                              notify("ok", `Removed ${o.user?.email || "owner"} from this pharmacy.`);
                                              if (editingOwner?.userId === uid) setEditingOwner(null);
                                              await openTenantEditor(selectedTenantId);
                                            }, `remove-owner-${uid}`);
                                          }}
                                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                                          title="Remove owner from this pharmacy"
                                        >
                                          {busyKey === `remove-owner-${uid}` ? (
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                          ) : (
                                            <Trash2 className="h-3 w-3" />
                                          )}
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>

                                {isEditing && editingOwner && (
                                  <form
                                    onSubmit={async (e) => {
                                      e.preventDefault();
                                      setEditOwnerPwError("");
                                      if (editingOwner.newPassword) {
                                        if (editingOwner.newPassword.length < 8) {
                                          return setEditOwnerPwError("Password must be at least 8 characters");
                                        }
                                        if (!/[A-Za-z]/.test(editingOwner.newPassword) || !/[0-9]/.test(editingOwner.newPassword)) {
                                          return setEditOwnerPwError("Password must contain both letters and numbers");
                                        }
                                      }
                                      await withBusy("Saving owner account...", async () => {
                                        const res = await fetch(`/api/admin/tenants/${selectedTenantId}/users/${editingOwner.userId}`, {
                                          method: "PATCH",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            name: editingOwner.name.trim(),
                                            email: editingOwner.email.trim(),
                                            phone: editingOwner.phone.trim(),
                                            status: editingOwner.status,
                                            newPassword: editingOwner.newPassword.trim() || undefined,
                                          }),
                                        });
                                        const d = await res.json().catch(() => ({}));
                                        if (!res.ok) {
                                          const parsed = extractApiError(d, "Could not update owner account.");
                                          if (parsed.fieldErrors.newPassword) {
                                            setEditOwnerPwError(parsed.fieldErrors.newPassword);
                                          }
                                          return notify("err", parsed.message);
                                        }
                                        notify(
                                          "ok",
                                          d.passwordChanged
                                            ? `Updated ${editingOwner.email} and changed password.`
                                            : `Updated ${editingOwner.email}.`
                                        );
                                        setEditingOwner(null);
                                        await openTenantEditor(selectedTenantId);
                                      }, `save-owner-${editingOwner.userId}`);
                                    }}
                                    className="grid gap-3 border-t border-slate-200/80 pt-3 sm:grid-cols-2"
                                  >
                                    <div className="space-y-1">
                                      <Label className="text-[11px]">Full Name</Label>
                                      <Input
                                        required
                                        value={editingOwner.name}
                                        onChange={(e) => setEditingOwner({ ...editingOwner, name: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-[11px]">Email Address</Label>
                                      <Input
                                        required
                                        type="email"
                                        value={editingOwner.email}
                                        onChange={(e) => setEditingOwner({ ...editingOwner, email: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-[11px]">Phone (optional)</Label>
                                      <Input
                                        value={editingOwner.phone}
                                        placeholder="9876543210"
                                        onChange={(e) => setEditingOwner({ ...editingOwner, phone: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-[11px]">Account Status</Label>
                                      <select
                                        value={editingOwner.status}
                                        onChange={(e) =>
                                          setEditingOwner({
                                            ...editingOwner,
                                            status: e.target.value === "disabled" ? "disabled" : "active",
                                          })
                                        }
                                        className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
                                      >
                                        <option value="active">Active (Can Sign In)</option>
                                        <option value="disabled">Disabled (Blocked)</option>
                                      </select>
                                    </div>
                                    <div className="space-y-1 sm:col-span-2">
                                      <Label className="flex items-center gap-1 text-[11px]">
                                        <KeyRound className="h-3 w-3" /> New Password (leave blank to keep current)
                                      </Label>
                                      <div className="relative">
                                        <Input
                                          type={showEditOwnerPw ? "text" : "password"}
                                          placeholder="8+ characters with letters & numbers"
                                          value={editingOwner.newPassword}
                                          onChange={(e) => {
                                            setEditOwnerPwError("");
                                            setEditingOwner({ ...editingOwner, newPassword: e.target.value });
                                          }}
                                          className="pr-10"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => setShowEditOwnerPw((v) => !v)}
                                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                          aria-label={showEditOwnerPw ? "Hide password" : "Show password"}
                                        >
                                          {showEditOwnerPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                      </div>
                                      {editOwnerPwError && (
                                        <p className="text-[11px] font-medium text-red-600">{editOwnerPwError}</p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 sm:col-span-2">
                                      <button
                                        type="submit"
                                        disabled={busyKey === `save-owner-${editingOwner.userId}`}
                                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                                      >
                                        {busyKey === `save-owner-${editingOwner.userId}` ? (
                                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                          <Save className="h-3.5 w-3.5" />
                                        )}
                                        {busyKey === `save-owner-${editingOwner.userId}` ? "Saving..." : "Save User Changes"}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingOwner(null)}
                                        className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                )}
                              </div>
                            );
                          })}
                          {(!tenantEditor.owners || tenantEditor.owners.length === 0) && (
                            <p className="text-xs text-slate-400">
                              No owner accounts linked yet. Add one below.
                            </p>
                          )}
                        </div>

                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            setNewOwnerPwError("");
                            if (newOwner.password.length < 8) {
                              return setNewOwnerPwError("Password must be at least 8 characters");
                            }
                            if (!/[A-Za-z]/.test(newOwner.password) || !/[0-9]/.test(newOwner.password)) {
                              return setNewOwnerPwError("Password must contain both letters and numbers");
                            }
                            await withBusy("Adding owner account...", async () => {
                              const res = await fetch(`/api/admin/tenants/${selectedTenantId}`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(newOwner),
                              });
                              const d = await res.json().catch(() => ({}));
                              if (!res.ok) {
                                const parsed = extractApiError(d, "Could not create owner account.");
                                if (parsed.fieldErrors.password) {
                                  setNewOwnerPwError(parsed.fieldErrors.password);
                                }
                                return notify("err", parsed.message);
                              }
                              setNewOwnerPwError("");
                              notify(
                                "ok",
                                d.existed
                                  ? `Linked & updated existing owner account: ${newOwner.email}`
                                  : `Owner account created: ${newOwner.email}`
                              );
                              setNewOwner({ name: "", email: "", phone: "", password: "" });
                              await openTenantEditor(selectedTenantId);
                            }, "add-owner");
                          }}
                          className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5"
                        >
                          <Input
                            required
                            placeholder="Owner Name"
                            value={newOwner.name}
                            onChange={(e) => setNewOwner({ ...newOwner, name: e.target.value })}
                          />
                          <Input
                            required
                            type="email"
                            placeholder="owner@pharmacy.in"
                            value={newOwner.email}
                            onChange={(e) => setNewOwner({ ...newOwner, email: e.target.value })}
                          />
                          <Input
                            placeholder="Phone (optional)"
                            value={newOwner.phone}
                            onChange={(e) => setNewOwner({ ...newOwner, phone: e.target.value })}
                          />
                          <div className="space-y-1">
                            <div className="relative">
                              <Input
                                required
                                type={showNewOwnerPw ? "text" : "password"}
                                minLength={8}
                                placeholder="Password (8+ letters & nums)"
                                value={newOwner.password}
                                onChange={(e) => {
                                  setNewOwnerPwError("");
                                  setNewOwner({ ...newOwner, password: e.target.value });
                                }}
                                className="pr-9"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewOwnerPw((v) => !v)}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                aria-label={showNewOwnerPw ? "Hide password" : "Show password"}
                              >
                                {showNewOwnerPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                            {newOwnerPwError && (
                              <p className="text-[11px] font-medium text-red-600">{newOwnerPwError}</p>
                            )}
                          </div>
                          <button
                            type="submit"
                            disabled={busyKey === "add-owner"}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                          >
                            {busyKey === "add-owner" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
                            {busyKey === "add-owner" ? "Adding..." : "Add Owner"}
                          </button>
                        </form>
                      </div>

                      {/* Owner Permission Toggles */}
                      <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-5">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Owner Dashboard Access ({tenantEditor.ownerEmail || "owner"})
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            By default, owners can only add/remove medicines, manage internal stock, publish public stock, download QR codes, and contact support. Turn ON a card to unlock it for this owner.
                          </p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {ADMIN_GRANTABLE_OWNER_FEATURES.map((feat) => {
                            const lockedByPlan =
                              feat.key === "domains" &&
                              tenantEditor.plan &&
                              !tenantEditor.plan.customDomainAllowed;
                            return (
                              <div key={feat.key} className={lockedByPlan ? "opacity-60 pointer-events-none" : ""}>
                                <ToggleCard
                                  checked={
                                    !lockedByPlan &&
                                    tenantEditor.grantedOwnerFeatureKeys.includes(feat.key)
                                  }
                                  accent="emerald"
                                  label={feat.label}
                                  description={
                                    lockedByPlan
                                      ? `Locked on ${tenantEditor.plan.name} plan. Upgrade to Standard or Hospital to unlock.`
                                      : feat.description
                                  }
                                  onChange={(next) => {
                                    const set = new Set<string>(tenantEditor.grantedOwnerFeatureKeys);
                                    if (next) set.add(feat.key);
                                    else set.delete(feat.key);
                                    setTenantEditor({
                                      ...tenantEditor,
                                      grantedOwnerFeatureKeys: Array.from(set),
                                    });
                                  }}
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ================= DOMAINS ================= */}
          {section === "domains" && !selectedTenantId && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4">
                <h2 className="text-sm font-bold text-slate-900">Add Custom Domain</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newDomainTenantId || !newDomainHost.trim()) return;
                    await adminAction(
                      {
                        action: "domain_create",
                        tenantId: newDomainTenantId,
                        hostname: newDomainHost.trim().toLowerCase(),
                        type: "custom",
                        status: newDomainStatus,
                        isPrimary: newDomainPrimary,
                      },
                      "Custom domain added.",
                      "domain_create"
                    );
                    setNewDomainHost("");
                  }}
                  className="grid gap-3 sm:grid-cols-12 items-end"
                >
                  <div className="space-y-1 sm:col-span-4">
                    <Label>Pharmacy</Label>
                    <select
                      required
                      value={newDomainTenantId}
                      onChange={(e) => setNewDomainTenantId(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-[#f8faf9] px-3 text-xs"
                    >
                      <option value="">Select pharmacy...</option>
                      {(data.tenants || []).map((t: any) => (
                        <option key={t._id} value={t._id}>
                          {t.name} ({t.slug})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1 sm:col-span-4">
                    <Label>Hostname</Label>
                    <Input
                      required
                      placeholder="sharmamedical.in"
                      value={newDomainHost}
                      onChange={(e) => setNewDomainHost(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Status</Label>
                    <select
                      value={newDomainStatus}
                      onChange={(e) => setNewDomainStatus(e.target.value as "pending" | "verified")}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-[#f8faf9] px-3 text-xs"
                    >
                      <option value="pending">Pending TXT</option>
                      <option value="verified">Verified</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={busyKey === "domain_create"}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#e1f885] px-4 text-xs font-bold text-[#0b2c2a] hover:brightness-95 disabled:opacity-60"
                    >
                      {busyKey === "domain_create" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      {busyKey === "domain_create" ? "Adding..." : "Add Domain"}
                    </button>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-600 sm:col-span-12">
                    <input type="checkbox" checked={newDomainPrimary} onChange={(e) => setNewDomainPrimary(e.target.checked)} />
                    Set as primary public domain
                  </label>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200/60 bg-white shadow-xs divide-y divide-slate-100">
                {data.domains.map((d: any) => {
                  const isEditing = editingDomainId === d._id;
                  return (
                    <div key={d._id} className="px-5 py-4 text-sm">
                      {!isEditing ? (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingDomainId(d._id);
                                  setEditingDomainHost(d.hostname);
                                  setEditingDomainStatus(d.status);
                                  setEditingDomainPrimary(Boolean(d.isPrimary));
                                }}
                                title="Edit domain"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-white hover:text-[#0b2c2a]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <span className="font-semibold text-slate-900">{d.hostname}</span>
                              {d.isPrimary && (
                                <span className="rounded-full bg-[#0b2c2a] px-2 py-0.5 text-[10px] font-semibold text-[#e1f885]">
                                  Primary
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 pl-9 text-xs text-slate-500 capitalize">
                              {d.tenantId?.name} • {d.type}
                            </div>
                            {d.type === "custom" && d.status !== "verified" && (
                              <div className="ml-9 mt-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600">
                                DNS TXT: <code>{d.verificationToken}</code>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <StatusPill status={d.status} />
                            {d.status !== "verified" && (
                              <button
                                disabled={busyKey === `domain_status-${d._id}`}
                                onClick={() => adminAction({ action: "domain_status", domainId: d._id, status: "verified" }, "Domain verified.")}
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#e1f885] px-3 text-xs font-bold text-[#0b2c2a] disabled:opacity-60"
                              >
                                {busyKey === `domain_status-${d._id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                                {busyKey === `domain_status-${d._id}` ? "Verifying..." : "Verify"}
                              </button>
                            )}
                            <button
                              disabled={busyKey === `domain_delete-${d._id}`}
                              onClick={() => adminAction({ action: "domain_delete", domainId: d._id }, "Domain removed.")}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:opacity-60"
                            >
                              {busyKey === `domain_delete-${d._id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-12 items-end">
                          <div className="space-y-1 sm:col-span-5"><Label>Hostname</Label><Input value={editingDomainHost} onChange={(e) => setEditingDomainHost(e.target.value)} /></div>
                          <div className="space-y-1 sm:col-span-3">
                            <Label>Status</Label>
                            <select value={editingDomainStatus} onChange={(e) => setEditingDomainStatus(e.target.value)} className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs">
                              <option value="pending">Pending</option>
                              <option value="verified">Verified</option>
                              <option value="failed">Failed</option>
                              <option value="disabled">Disabled</option>
                            </select>
                          </div>
                          <div className="flex gap-2 justify-end sm:col-span-4">
                            <Button size="sm" variant="outline" className="rounded-full" onClick={() => setEditingDomainId(null)}>Cancel</Button>
                            <button
                              disabled={busyKey === `domain_update-${d._id}`}
                              onClick={async () => {
                                await adminAction(
                                  { action: "domain_update", domainId: d._id, hostname: editingDomainHost.trim().toLowerCase(), status: editingDomainStatus, isPrimary: editingDomainPrimary },
                                  "Domain updated."
                                );
                                setEditingDomainId(null);
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-[#e1f885] px-4 text-xs font-bold text-[#0b2c2a] disabled:opacity-60"
                            >
                              {busyKey === `domain_update-${d._id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                              {busyKey === `domain_update-${d._id}` ? "Saving..." : "Save"}
                            </button>
                          </div>
                          <label className="flex items-center gap-2 text-xs text-slate-600 sm:col-span-12">
                            <input type="checkbox" checked={editingDomainPrimary} onChange={(e) => setEditingDomainPrimary(e.target.checked)} />
                            Set as primary public domain
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= VERIFICATIONS ================= */}
          {section === "verifications" && !selectedTenantId && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Drug Licences</h2>
                {data.licencesQueue.map((l: any) => (
                  <div key={l._id} className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <div>
                        <div className="font-semibold">{l.licenceNumber}</div>
                        <div className="text-xs text-slate-500">{l.tenantId?.name} • {l.licenceType}</div>
                      </div>
                      <StatusPill status={l.verificationStatus} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        disabled={busyKey === `verify-approve-${l._id}`}
                        onClick={() => adminAction({ action: "verify_decision", resourceType: "licence", resourceId: l._id, status: "verified" }, "Licence reviewed.", `verify-approve-${l._id}`)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#e1f885] px-3.5 text-xs font-bold text-[#0b2c2a] disabled:opacity-60"
                      >
                        {busyKey === `verify-approve-${l._id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                        Approve
                      </button>
                      <Button size="sm" variant="outline" className="rounded-full text-red-600" loading={busyKey === `verify-reject-${l._id}`} onClick={() => adminAction({ action: "verify_decision", resourceType: "licence", resourceId: l._id, status: "rejected" }, "Licence rejected.", `verify-reject-${l._id}`)}>
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Pharmacists</h2>
                {data.pharmacistsQueue.map((p: any) => (
                  <div key={p._id} className="rounded-xl border border-slate-200 p-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-2">
                      <div>
                        <div className="font-semibold">{p.fullName}</div>
                        <div className="text-xs text-slate-500">{p.tenantId?.name} • Reg: {p.registrationNumber}</div>
                      </div>
                      <StatusPill status={p.verificationStatus} />
                    </div>
                    <div className="flex gap-2">
                      <button
                        disabled={busyKey === `verify-approve-${p._id}`}
                        onClick={() => adminAction({ action: "verify_decision", resourceType: "pharmacist", resourceId: p._id, status: "verified" }, "Pharmacist reviewed.", `verify-approve-${p._id}`)}
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#e1f885] px-3.5 text-xs font-bold text-[#0b2c2a] disabled:opacity-60"
                      >
                        {busyKey === `verify-approve-${p._id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                        Approve
                      </button>
                      <Button size="sm" variant="outline" className="rounded-full text-red-600" loading={busyKey === `verify-reject-${p._id}`} onClick={() => adminAction({ action: "verify_decision", resourceType: "pharmacist", resourceId: p._id, status: "rejected" }, "Pharmacist rejected.", `verify-reject-${p._id}`)}>
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= COMPLIANCE ================= */}
          {section === "compliance" && !selectedTenantId && (
            <div className="space-y-3">
              {data.complianceRequirements.map((req: any) => (
                <ToggleCard
                  key={req._id}
                  accent="emerald"
                  checked={Boolean(req.enabled)}
                  label={req.title}
                  description={`${req.description} • Applies to: ${req.appliesTo.join(", ")}${
                    req.requiresOfficialConfirmation ? " • Pending official confirmation" : ""
                  }`}
                  onChange={(next) =>
                    adminAction({ action: "update_compliance", requirementId: req._id, enabled: next }, "Compliance rule updated.")
                  }
                />
              ))}
            </div>
          )}

          {/* ================= PLANS ================= */}
          {section === "plans" && !selectedTenantId && (
            <div className="space-y-6">
              {editingPlan && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const features = editingPlan.featuresText
                      .split(/\r?\n/)
                      .map((f) => f.trim())
                      .filter(Boolean);
                    await adminAction(
                      {
                        action: "update_plan",
                        planId: editingPlan._id,
                        name: editingPlan.name.trim(),
                        badge: editingPlan.badge.trim(),
                        isFeatured: editingPlan.isFeatured,
                        description: editingPlan.description.trim(),
                        monthlyPriceInr: Number(editingPlan.monthlyPriceInr) || 0,
                        annualPriceInr: Number(editingPlan.annualPriceInr) || 0,
                        medicineLimit: Math.max(1, Number(editingPlan.medicineLimit) || 1),
                        staffLimit: Math.max(1, Number(editingPlan.staffLimit) || 1),
                        customDomainAllowed: editingPlan.customDomainAllowed,
                        features,
                      },
                      "Plan updated live on website.",
                      `update-plan-${editingPlan._id}`
                    );
                    setEditingPlan(null);
                  }}
                  className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#073431]">
                        Edit Plan: {editingPlan.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Changes reflect immediately on the public IsoPharmacy pricing section.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingPlan(null)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1">
                      <Label>Plan Name</Label>
                      <Input
                        required
                        value={editingPlan.name}
                        onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Badge Label (Optional)</Label>
                      <Input
                        placeholder="Most Picked / Hospital Premise"
                        value={editingPlan.badge}
                        onChange={(e) => setEditingPlan({ ...editingPlan, badge: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Monthly Price (₹ + GST)</Label>
                      <Input
                        type="number"
                        min={0}
                        required
                        value={editingPlan.monthlyPriceInr}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, monthlyPriceInr: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Yearly Price (₹ + GST)</Label>
                      <Input
                        type="number"
                        min={0}
                        required
                        value={editingPlan.annualPriceInr}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, annualPriceInr: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <Label>Short Description</Label>
                      <Input
                        value={editingPlan.description}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, description: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Medicine Limit</Label>
                      <Input
                        type="number"
                        min={1}
                        required
                        value={editingPlan.medicineLimit}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, medicineLimit: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Staff Login Limit</Label>
                      <Input
                        type="number"
                        min={1}
                        required
                        value={editingPlan.staffLimit}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, staffLimit: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                      <Label>Features (one plain-English feature per line)</Label>
                      <Textarea
                        rows={6}
                        value={editingPlan.featuresText}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, featuresText: e.target.value })
                        }
                        placeholder={"Your own pharmacy website in English or Hindi\nPrintable QR code poster for your counter"}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap gap-5 text-xs text-slate-700">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editingPlan.isFeatured}
                          onChange={(e) =>
                            setEditingPlan({ ...editingPlan, isFeatured: e.target.checked })
                          }
                        />
                        Highlight as Featured / Most Picked
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={editingPlan.customDomainAllowed}
                          onChange={(e) =>
                            setEditingPlan({
                              ...editingPlan,
                              customDomainAllowed: e.target.checked,
                            })
                          }
                        />
                        Custom Domain Allowed
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-full"
                        onClick={() => setEditingPlan(null)}
                      >
                        Cancel
                      </Button>
                      <button
                        type="submit"
                        disabled={busyKey === `update-plan-${editingPlan._id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                      >
                        {busyKey === `update-plan-${editingPlan._id}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        {busyKey === `update-plan-${editingPlan._id}` ? "Saving..." : "Save Plan"}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid gap-5 md:grid-cols-3">
                {data.plans.map((p: any, idx: number) => {
                  const highlighted = Boolean(p.isFeatured || idx === 1);
                  return (
                    <div
                      key={p._id}
                      className={`flex flex-col justify-between rounded-2xl p-6 shadow-xs ${
                        highlighted
                          ? "bg-[#0b2c2a] text-white"
                          : "border border-slate-200/60 bg-white text-slate-900"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold">{p.name}</h3>
                          {(p.badge || highlighted) && (
                            <span className="rounded-full bg-[#e1f885] px-2.5 py-0.5 text-[10px] font-bold text-[#0b2c2a]">
                              {p.badge || "Popular"}
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-1 text-xs ${
                            highlighted ? "text-emerald-100/75" : "text-slate-500"
                          }`}
                        >
                          {p.description}
                        </p>
                        <div className="mt-4 space-y-1.5">
                          <div className={`text-xs font-semibold uppercase tracking-wider ${highlighted ? "text-[#e1f885]" : "text-emerald-700"}`}>
                            Monthly
                          </div>
                          <div>
                            <span className="text-3xl font-bold">{formatInr(p.monthlyPriceInr)}</span>
                            <span className={`text-xs ${highlighted ? "text-emerald-100/70" : "text-slate-500"}`}>
                              {" "}+ 18% GST / month
                            </span>
                          </div>
                          <div className={`pt-1 text-xs ${highlighted ? "text-emerald-100/85" : "text-slate-600"}`}>
                            Yearly: <strong>{formatInr(p.annualPriceInr)}</strong> + 18% GST / year
                          </div>
                        </div>
                        <div className={`mt-4 space-y-1.5 border-t pt-3 text-xs ${highlighted ? "border-white/10 text-emerald-100/80" : "border-slate-100 text-slate-600"}`}>
                          <div className="flex justify-between"><span>Medicines</span><strong>{p.medicineLimit}</strong></div>
                          <div className="flex justify-between"><span>Staff Logins</span><strong>{p.staffLimit}</strong></div>
                          <div className="flex justify-between"><span>Custom Domain</span><strong>{p.customDomainAllowed ? "Yes" : "No"}</strong></div>
                          <div className="flex justify-between"><span>Features listed</span><strong>{(p.features || []).length}</strong></div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingPlan({
                            _id: p._id,
                            name: p.name || "",
                            badge: p.badge || "",
                            isFeatured: Boolean(p.isFeatured),
                            description: p.description || "",
                            monthlyPriceInr: Number(p.monthlyPriceInr) || 0,
                            annualPriceInr: Number(p.annualPriceInr) || 0,
                            medicineLimit: Number(p.medicineLimit) || 1000,
                            staffLimit: Number(p.staffLimit) || 2,
                            customDomainAllowed: Boolean(p.customDomainAllowed),
                            featuresText: (p.features || []).join("\n"),
                          })
                        }
                        className={`mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all ${
                          highlighted
                            ? "bg-[#e1f885] text-[#0b2c2a] hover:brightness-95"
                            : "bg-[#073431] text-white hover:opacity-90"
                        }`}
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit Plan &amp; Features
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= OFFERS ================= */}
          {section === "offers" && !selectedTenantId && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await withBusy(
                    "Creating offer...",
                    async () => {
                      const res = await fetch("/api/admin/offers", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(newOffer),
                      });
                      const d = await res.json().catch(() => ({}));
                      if (!res.ok) {
                        notify("err", d.error || "Could not create offer.");
                        return;
                      }
                      notify("ok", "Offer added live on website!");
                      setNewOffer({
                        title: "",
                        badgeText: "Limited Offer",
                        description: "",
                        validUntil: "31 March 2027",
                        ctaLabel: "Claim Offer",
                        ctaHref: "/register",
                        showOnLanding: true,
                        showOnPricing: true,
                      });
                      await loadOffers();
                    },
                    "create-offer"
                  );
                }}
                className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-4"
              >
                <div>
                  <h2 className="text-sm font-bold text-[#073431]">Add New Website Offer</h2>
                  <p className="text-xs text-slate-500">
                    Active offers appear automatically on the IsoPharmacy landing page and pricing section.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Offer Headline *</Label>
                    <Input
                      required
                      placeholder="First 3 Months Free on All Yearly Plans"
                      value={newOffer.title}
                      onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Badge Label</Label>
                    <Input
                      placeholder="Limited Offer"
                      value={newOffer.badgeText}
                      onChange={(e) => setNewOffer({ ...newOffer, badgeText: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Valid Until</Label>
                    <Input
                      placeholder="31 March 2027"
                      value={newOffer.validUntil}
                      onChange={(e) => setNewOffer({ ...newOffer, validUntil: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                    <Label>Short Description (Optional)</Label>
                    <Input
                      placeholder="Explain the offer clearly in one line..."
                      value={newOffer.description}
                      onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-5 text-xs text-slate-700">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newOffer.showOnLanding}
                        onChange={(e) => setNewOffer({ ...newOffer, showOnLanding: e.target.checked })}
                      />
                      Show in Hero
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newOffer.showOnPricing}
                        onChange={(e) => setNewOffer({ ...newOffer, showOnPricing: e.target.checked })}
                      />
                      Show on Pricing
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={busyKey === "create-offer"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {busyKey === "create-offer" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    {busyKey === "create-offer" ? "Publishing..." : "Publish Offer"}
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {offers.map((o: any) => (
                  <div
                    key={o._id}
                    className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#e1f885] px-2.5 py-0.5 text-[10px] font-bold text-[#073431]">
                            {o.badgeText || "Offer"}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{o.title}</span>
                          {o.validUntil && (
                            <span className="text-xs font-semibold text-amber-700">
                              · Till {o.validUntil}
                            </span>
                          )}
                        </div>
                        {o.description && (
                          <p className="text-xs text-slate-500">{o.description}</p>
                        )}
                        <div className="text-[11px] text-slate-400">
                          {o.showOnLanding ? "Hero: ON" : "Hero: OFF"} •{" "}
                          {o.showOnPricing ? "Pricing: ON" : "Pricing: OFF"}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingOffer(
                              editingOffer?._id === o._id
                                ? null
                                : {
                                    _id: o._id,
                                    title: o.title || "",
                                    badgeText: o.badgeText || "Limited Offer",
                                    description: o.description || "",
                                    validUntil: o.validUntil || "",
                                    showOnLanding: o.showOnLanding !== false,
                                    showOnPricing: o.showOnPricing !== false,
                                  }
                            )
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `toggle-offer-${o._id}`}
                          onClick={async () => {
                            await withBusy(
                              "Updating offer...",
                              async () => {
                                const r = await fetch("/api/admin/offers", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ offerId: o._id, isActive: !o.isActive }),
                                });
                                if (r.ok) {
                                  notify("ok", o.isActive ? "Offer paused." : "Offer activated.");
                                  await loadOffers();
                                } else {
                                  notify("err", "Could not update offer.");
                                }
                              },
                              `toggle-offer-${o._id}`
                            );
                          }}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold disabled:opacity-60 ${
                            o.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {busyKey === `toggle-offer-${o._id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                          {o.isActive ? "Active" : "Paused"}
                        </button>

                        <button
                          type="button"
                          disabled={busyKey === `del-offer-${o._id}`}
                          onClick={async () => {
                            await withBusy(
                              "Deleting offer...",
                              async () => {
                                const r = await fetch(`/api/admin/offers?offerId=${encodeURIComponent(o._id)}`, {
                                  method: "DELETE",
                                });
                                if (r.ok) {
                                  notify("ok", "Offer deleted.");
                                  await loadOffers();
                                } else {
                                  notify("err", "Could not delete offer.");
                                }
                              },
                              `del-offer-${o._id}`
                            );
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:opacity-60"
                          title="Delete offer"
                        >
                          {busyKey === `del-offer-${o._id}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {editingOffer?._id === o._id && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await withBusy(
                            "Saving offer...",
                            async () => {
                              const r = await fetch("/api/admin/offers", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  offerId: o._id,
                                  title: editingOffer.title,
                                  badgeText: editingOffer.badgeText,
                                  description: editingOffer.description,
                                  validUntil: editingOffer.validUntil,
                                  showOnLanding: editingOffer.showOnLanding,
                                  showOnPricing: editingOffer.showOnPricing,
                                }),
                              });
                              if (r.ok) {
                                notify("ok", "Offer updated live!");
                                setEditingOffer(null);
                                await loadOffers();
                              } else {
                                notify("err", "Could not save offer changes.");
                              }
                            },
                            `save-offer-${o._id}`
                          );
                        }}
                        className="grid gap-3 rounded-xl border border-emerald-200 bg-[#f4fbf9] p-4 sm:grid-cols-2 lg:grid-cols-4"
                      >
                        <div className="space-y-1 sm:col-span-2">
                          <Label>Offer Headline *</Label>
                          <Input
                            required
                            value={editingOffer.title}
                            onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label>Badge Label</Label>
                          <Input
                            value={editingOffer.badgeText}
                            onChange={(e) => setEditingOffer({ ...editingOffer, badgeText: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label>Valid Until</Label>
                          <Input
                            value={editingOffer.validUntil}
                            onChange={(e) => setEditingOffer({ ...editingOffer, validUntil: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                          <Label>Short Description</Label>
                          <Input
                            value={editingOffer.description}
                            onChange={(e) => setEditingOffer({ ...editingOffer, description: e.target.value })}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-4">
                          <div className="flex flex-wrap gap-5 text-xs text-slate-700">
                            <label className="inline-flex cursor-pointer items-center gap-2">
                              <input
                                type="checkbox"
                                checked={editingOffer.showOnLanding}
                                onChange={(e) => setEditingOffer({ ...editingOffer, showOnLanding: e.target.checked })}
                              />
                              Show in Hero
                            </label>
                            <label className="inline-flex cursor-pointer items-center gap-2">
                              <input
                                type="checkbox"
                                checked={editingOffer.showOnPricing}
                                onChange={(e) => setEditingOffer({ ...editingOffer, showOnPricing: e.target.checked })}
                              />
                              Show on Pricing
                            </label>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="rounded-full"
                              onClick={() => setEditingOffer(null)}
                            >
                              Cancel
                            </Button>
                            <button
                              type="submit"
                              disabled={busyKey === `save-offer-${o._id}`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                            >
                              {busyKey === `save-offer-${o._id}` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Save className="h-3.5 w-3.5" />
                              )}
                              {busyKey === `save-offer-${o._id}` ? "Saving..." : "Save Changes"}
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
                {offers.length === 0 && (
                  <div className="rounded-2xl bg-white p-8 text-center text-xs text-slate-500 shadow-xs">
                    No custom offers added yet. The default March 31 offer stays live until you add or manage offers here.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= SUPPORT TICKETS ================= */}
          {section === "tickets" && !selectedTenantId && (
            <div className="space-y-3">
              {data.tickets.map((t: any) => (
                <div key={t._id} className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-3">
                  <div className="flex justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{t.subject}</div>
                      <div className="text-xs text-slate-500">{t.tenantId?.name} • {formatDateTime(t.createdAt)}</div>
                    </div>
                    <StatusPill status={t.status} />
                  </div>
                  <p className="text-sm text-slate-600">{t.message}</p>
                  {t.status !== "resolved" && (
                    <button
                      disabled={busyKey === `reply_ticket-${t._id}`}
                      onClick={() => adminAction({ action: "reply_ticket", ticketId: t._id, status: "resolved", adminReply: "Resolved by platform support." }, "Ticket resolved.")}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#e1f885] px-4 text-xs font-bold text-[#0b2c2a] disabled:opacity-60"
                    >
                      {busyKey === `reply_ticket-${t._id}` && <Loader2 className="h-3 w-3 animate-spin" />}
                      {busyKey === `reply_ticket-${t._id}` ? "Resolving..." : "Mark Resolved"}
                    </button>
                  )}
                </div>
              ))}
              {data.tickets.length === 0 && (
                <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500 shadow-xs">
                  No support tickets yet.
                </div>
              )}
            </div>
          )}

          {/* ================= SUPER ADMINS ================= */}
          {section === "admins" && !selectedTenantId && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Create New Super Admin
                  </h2>
                  <p className="text-xs text-slate-500">
                    Super Admins have full access to all pharmacies, domains, templates, verification queues, and settings.
                  </p>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await withBusy("Creating Super Admin...", async () => {
                      const res = await fetch("/api/admin/users", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(newAdmin),
                      });
                      const d = await res.json().catch(() => ({}));
                      if (!res.ok) {
                        const parsed = extractApiError(d, "Could not create Super Admin.");
                        if (parsed.fieldErrors.password) {
                          setNewAdminPwError(parsed.fieldErrors.password);
                        }
                        return notify("err", parsed.message);
                      }
                      setNewAdminPwError("");
                      notify("ok", `Super Admin created: ${newAdmin.email}`);
                      setNewAdmin({ name: "", email: "", password: "" });
                      await loadSuperAdmins();
                    }, "create-admin");
                  }}
                  className="grid gap-3 sm:grid-cols-4"
                >
                  <Input
                    required
                    placeholder="Full Name"
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                  />
                  <Input
                    required
                    type="email"
                    placeholder="admin@isomorphic.in"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  />
                  <div className="space-y-1">
                    <Input
                      required
                      type="password"
                      minLength={10}
                      placeholder="Password (10+ letters & nums)"
                      value={newAdmin.password}
                      onChange={(e) => {
                        setNewAdminPwError("");
                        setNewAdmin({ ...newAdmin, password: e.target.value });
                      }}
                    />
                    {newAdminPwError && (
                      <p className="text-[11px] font-medium text-red-600">{newAdminPwError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={busyKey === "create-admin"}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#073431] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                  >
                    {busyKey === "create-admin" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
                    {busyKey === "create-admin" ? "Creating..." : "Create Admin"}
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                    <tr>
                      <th className="rounded-l-lg px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">MFA</th>
                      <th className="px-4 py-3">Last Login</th>
                      <th className="rounded-r-lg px-4 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {superAdmins.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-900">{a.name}</td>
                        <td className="px-4 py-3 text-slate-600">{a.email}</td>
                        <td className="px-4 py-3">{a.mfaEnabled ? "Enabled" : "Off"}</td>
                        <td className="px-4 py-3 text-slate-500">
                          {a.lastLoginAt ? formatDateTime(a.lastLoginAt) : "Never"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <StatusPill status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= AUDIT LOGS ================= */}
          {section === "audit" && !selectedTenantId && (
            <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                  <tr>
                    <th className="rounded-l-lg px-4 py-3">Time</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Resource</th>
                    <th className="rounded-r-lg px-4 py-3 text-right">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.auditLogs.map((log: any) => (
                    <tr key={log._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{log.action}</td>
                      <td className="px-4 py-3 text-slate-600">{log.userEmail || "system"}</td>
                      <td className="px-4 py-3 text-slate-500">{log.resource}</td>
                      <td className="px-4 py-3 text-right"><StatusPill status={log.severity} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
