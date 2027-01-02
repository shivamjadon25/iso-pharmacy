"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Pill,
  Globe,
  Palette,
  ShieldCheck,
  Users,
  QrCode,
  LifeBuoy,
  LogOut,
  Plus,
  Upload,
  Download,
  ExternalLink,
  AlertTriangle,
  History,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Search,
  Bell,
  Menu,
  X,
  Package,
  Pencil,
  Save,
  Ban,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LiveTemplateCard } from "@/components/templates/LiveTemplateCard";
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
import {
  BUILT_IN_TEMPLATES,
  COLOR_PRESETS,
  HOSPITAL_PRICE_FIELD_OPTIONS,
} from "@/lib/constants";
import { formatDateTime, formatInr } from "@/lib/utils";

type TabKey =
  | "overview"
  | "medicines"
  | "publications"
  | "branding"
  | "compliance"
  | "staff"
  | "qr"
  | "support";

interface MeState {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    isSuperAdmin: boolean;
    permissions: string[];
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
    pharmacyType: "retail" | "hospital";
    status: string;
    logoUrl?: string | null;
  } | null;
}

function StockPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    in_stock: "bg-[#dff7e7] text-[#176c3f]",
    active: "bg-[#dff7e7] text-[#176c3f]",
    verified: "bg-[#dff7e7] text-[#176c3f]",
    low_stock: "bg-[#fef4cf] text-[#9b6a00]",
    pending_review: "bg-[#fef4cf] text-[#9b6a00]",
    out_of_stock: "bg-[#ffe1e1] text-[#b42318]",
    superseded: "bg-slate-100 text-slate-600",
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

export default function PharmacyDashboardPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeState | null>(null);
  const [tab, setTab] = useState<TabKey>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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

  const [overview, setOverview] = useState<any>(null);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [medSearch, setMedSearch] = useState("");
  const [showAddMed, setShowAddMed] = useState(false);
  const [deleteMedTarget, setDeleteMedTarget] = useState<{ id: string; name: string; sku: string } | null>(null);
  const [editingMed, setEditingMed] = useState<{
    id: string;
    name: string;
    sku: string;
    genericName: string;
    brandName: string;
    manufacturer: string;
    strength: string;
    category: string;
    publicPrice: string;
    internalPurchasePrice: string;
    quantity: number;
  } | null>(null);
  const [newMed, setNewMed] = useState({
    name: "",
    sku: "",
    genericName: "",
    brandName: "",
    manufacturer: "",
    strength: "",
    dosageForm: "Tablet",
    packSize: "",
    category: "General",
    quantity: 20,
    publicPrice: "",
    internalPurchasePrice: "",
  });
  const [medLookupQuery, setMedLookupQuery] = useState("");
  const [medSuggestions, setMedSuggestions] = useState<
    {
      name: string;
      brandName: string;
      genericName: string;
      manufacturer: string;
      dosageForm: string;
      strength: string;
      packSize: string;
      category: string;
      source: string;
    }[]
  >([]);
  const [medLookupBusy, setMedLookupBusy] = useState(false);

  useEffect(() => {
    const q = medLookupQuery.trim();
    if (!showAddMed || q.length < 2) {
      setMedSuggestions([]);
      setMedLookupBusy(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      setMedLookupBusy(true);
      try {
        const res = await fetch(`/api/medicines/search?q=${encodeURIComponent(q)}`);
        const data = await res.json().catch(() => ({}));
        setMedSuggestions(Array.isArray(data?.results) ? data.results : []);
      } catch {
        setMedSuggestions([]);
      } finally {
        setMedLookupBusy(false);
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [medLookupQuery, showAddMed]);

  function applyMedicineSuggestion(s: (typeof medSuggestions)[number]) {
    const autoSku = (s.brandName || s.name)
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 18);
    setNewMed((prev) => ({
      ...prev,
      name: s.name || prev.name,
      sku: prev.sku || `${autoSku}-${Math.floor(100 + Math.random() * 900)}`,
      genericName: s.genericName || prev.genericName,
      brandName: s.brandName || prev.brandName,
      manufacturer: s.manufacturer || prev.manufacturer,
      strength: s.strength || prev.strength,
      dosageForm: s.dosageForm || prev.dosageForm,
      packSize: s.packSize || prev.packSize,
      category: s.category || prev.category,
    }));
    setMedLookupQuery("");
    setMedSuggestions([]);
  }

  const [preview, setPreview] = useState<any>(null);
  const [publications, setPublications] = useState<any[]>([]);
  const [pubNotes, setPubNotes] = useState("");
  const [settings, setSettings] = useState<any>(null);
  const [compliance, setCompliance] = useState<any>({
    licences: [],
    pharmacists: [],
    requirements: [],
  });
  const [newLic, setNewLic] = useState({
    licenceNumber: "",
    licenceType: "Form 20 / 21 Retail",
    holderName: "",
  });
  const [newPharm, setNewPharm] = useState({
    fullName: "",
    registrationNumber: "",
    pharmacyCouncil: "Uttar Pradesh Pharmacy Council",
    publicDisplayConsent: false,
  });

  const [members, setMembers] = useState<any[]>([]);
  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    password: "",
    role: "pharmacy_staff" as "pharmacy_staff" | "pharmacy_manager",
  });
  const [domains, setDomains] = useState<any[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [tickets, setTickets] = useState<any[]>([]);
  const [billing, setBilling] = useState<any>(null);
  const [newTicket, setNewTicket] = useState({ subject: "", message: "" });

  const notify = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const can = useCallback(
    (perm: string) => {
      if (!me) return false;
      if (me.user.isSuperAdmin) return true;
      return me.user.permissions.includes(perm);
    },
    [me]
  );

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data?.user) {
          router.push("/login");
          return;
        }
        if (data.user.isSuperAdmin && !data.tenant) {
          router.push("/admin");
          return;
        }
        setMe(data);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/tenant/overview");
    if (res.ok) setOverview(await res.json());
  }, []);

  const loadMedicines = useCallback(async () => {
    const res = await fetch(
      `/api/tenant/medicines?search=${encodeURIComponent(medSearch)}&limit=50`
    );
    if (res.ok) setMedicines((await res.json()).items || []);
  }, [medSearch]);

  const loadPublications = useCallback(async () => {
    const [pRes, hRes] = await Promise.all([
      can("publication:preview") ? fetch("/api/tenant/publications?mode=preview") : null,
      can("publication:history") ? fetch("/api/tenant/publications?mode=history") : null,
    ]);
    if (pRes?.ok) setPreview((await pRes.json()).preview);
    if (hRes?.ok) setPublications((await hRes.json()).publications || []);
  }, [can]);

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/tenant/settings");
    if (res.ok) setSettings((await res.json()).settings);
  }, []);

  const loadCompliance = useCallback(async () => {
    const res = await fetch("/api/tenant/compliance");
    if (res.ok) setCompliance(await res.json());
  }, []);

  const loadStaff = useCallback(async () => {
    const res = await fetch("/api/tenant/staff");
    if (res.ok) setMembers((await res.json()).members || []);
  }, []);

  const loadDomains = useCallback(async () => {
    const res = await fetch("/api/tenant/domains");
    if (res.ok) setDomains((await res.json()).domains || []);
  }, []);

  const loadSupportBilling = useCallback(async () => {
    const [tRes, bRes] = await Promise.all([
      can("support:view") ? fetch("/api/tenant/support?type=support") : null,
      can("billing:view") ? fetch("/api/tenant/support?type=billing") : null,
    ]);
    if (tRes?.ok) setTickets((await tRes.json()).tickets || []);
    if (bRes?.ok) setBilling(await bRes.json());
  }, [can]);

  useEffect(() => {
    if (!me) return;
    loadOverview();
    if (tab === "medicines") loadMedicines();
    if (tab === "publications") loadPublications();
    if (tab === "branding") loadSettings();
    if (tab === "compliance") loadCompliance();
    if (tab === "staff") loadStaff();
    if (tab === "qr") loadDomains();
    if (tab === "support") loadSupportBilling();
  }, [
    me,
    tab,
    loadOverview,
    loadMedicines,
    loadPublications,
    loadSettings,
    loadCompliance,
    loadStaff,
    loadDomains,
    loadSupportBilling,
  ]);

  async function handleLogout() {
    await withBusy(
      "Signing out...",
      async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/login");
        router.refresh();
      },
      "logout"
    );
  }

  async function handleAddMedicine(e: React.FormEvent) {
    e.preventDefault();
    await withBusy(
      "Saving medicine...",
      async () => {
      const res = await fetch("/api/tenant/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newMed,
          quantity: Number(newMed.quantity) || 0,
          publicPrice: newMed.publicPrice ? Number(newMed.publicPrice) : null,
          internalPurchasePrice: newMed.internalPurchasePrice
            ? Number(newMed.internalPurchasePrice)
            : null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return notify("err", d.error || "Failed to add medicine");
      notify("ok", "Medicine added to internal stock.");
      setShowAddMed(false);
      setNewMed({
        name: "",
        sku: "",
        genericName: "",
        brandName: "",
        manufacturer: "",
        strength: "",
        dosageForm: "Tablet",
        packSize: "",
        category: "General",
        quantity: 20,
        publicPrice: "",
        internalPurchasePrice: "",
      });
      await loadMedicines();
      await loadOverview();
      },
      "add-med"
    );
  }

  async function handleStockAdjust(
    medicineId: string,
    nextQty: number,
    availabilityOverride?: "in_stock" | "low_stock" | "out_of_stock" | "on_request",
    actionKey?: string
  ) {
    await withBusy(
      availabilityOverride === "out_of_stock"
        ? "Marking out of stock..."
        : "Updating stock...",
      async () => {
        const res = await fetch(`/api/tenant/stock/${medicineId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quantity: Math.max(0, nextQty),
            ...(availabilityOverride ? { availabilityOverride } : {}),
            movementType: "adjustment",
            reason:
              availabilityOverride === "out_of_stock"
                ? "Marked out of stock"
                : "Dashboard inline update",
          }),
        });
        if (!res.ok) return notify("err", "Stock update failed");
        notify(
          "ok",
          availabilityOverride === "out_of_stock"
            ? "Marked out of stock (remember to Publish to update live site)."
            : "Internal stock updated (not yet published)."
        );
        await loadMedicines();
        await loadOverview();
      },
      actionKey || `stock-${medicineId}`
    );
  }

  async function handleSaveEditMedicine(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMed) return;
    await withBusy(
      "Saving medicine changes...",
      async () => {
      const [medRes, stockRes] = await Promise.all([
        fetch(`/api/tenant/medicines/${editingMed.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: editingMed.name,
            sku: editingMed.sku,
            genericName: editingMed.genericName,
            brandName: editingMed.brandName,
            manufacturer: editingMed.manufacturer,
            strength: editingMed.strength,
            category: editingMed.category,
            publicPrice: editingMed.publicPrice !== "" ? Number(editingMed.publicPrice) : null,
            internalPurchasePrice:
              editingMed.internalPurchasePrice !== ""
                ? Number(editingMed.internalPurchasePrice)
                : null,
          }),
        }),
        fetch(`/api/tenant/stock/${editingMed.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quantity: Math.max(0, Number(editingMed.quantity) || 0),
            movementType: "adjustment",
            reason: "Medicine edited in dashboard",
          }),
        }),
      ]);
      if (!medRes.ok || !stockRes.ok) {
        return notify("err", "Could not save medicine changes.");
      }
      setEditingMed(null);
      notify("ok", "Medicine & stock updated.");
      await loadMedicines();
      await loadOverview();
      },
      "edit-med"
    );
  }

  async function handleDeleteMedicine(id: string) {
    await withBusy(
      "Deleting medicine...",
      async () => {
      const res = await fetch(`/api/tenant/medicines/${id}?permanent=true`, {
        method: "DELETE",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return notify("err", d.error || "Could not delete medicine");
      notify("ok", "Medicine deleted permanently.");
      await loadMedicines();
      await loadOverview();
      },
      `delete-med-${id}`
    );
  }

  async function handleExcelImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await withBusy(
      "Importing Excel medicines...",
      async () => {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/tenant/medicines/import", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return notify("err", data.error || "Excel import failed");
      notify("ok", `Imported: ${data.created} created, ${data.updated} updated.`);
      await loadMedicines();
      await loadOverview();
      },
      "import-excel"
    );
  }

  async function handlePublishStock() {
    await withBusy(
      "Publishing public stock snapshot...",
      async () => {
      const res = await fetch("/api/tenant/publications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: pubNotes }),
      });
      const data = await res.json();
      if (!res.ok) return notify("err", data.error || "Publication failed");
      notify("ok", `Published snapshot v${data.publication.version}!`);
      setPubNotes("");
      await loadPublications();
      await loadOverview();
      },
      "publish-stock"
    );
  }

  async function handleRollback(id: string) {
    await withBusy(
      "Restoring snapshot...",
      async () => {
      const res = await fetch(`/api/tenant/publications/${id}/rollback`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) return notify("err", data.error || "Rollback failed");
      notify("ok", `Rolled back to new snapshot v${data.publication.version}.`);
      await loadPublications();
      },
      `rollback-${id}`
    );
  }

  async function handleSaveBranding() {
    await withBusy(
      "Saving website branding...",
      async () => {
      const res = await fetch("/api/tenant/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateKey: settings.templateKey,
          websiteTitle: settings.websiteTitle,
          heroHeadline: settings.heroHeadline,
          heroSubheadline: settings.heroSubheadline,
          aboutContent: settings.aboutContent,
          primaryColor: settings.primaryColor,
          secondaryColor: settings.secondaryColor,
          language: settings.language === "hi" ? "hi" : "en",
          ownerDisplayName: settings.ownerDisplayName || "",
          ownerPhotoUrl: settings.ownerPhotoUrl || null,
          shopPhotoUrls: Array.isArray(settings.shopPhotoUrls)
            ? settings.shopPhotoUrls.filter(Boolean).slice(0, 6)
            : [],
          showMedicinePrices: settings.showMedicinePrices,
          showStockAvailability: settings.showStockAvailability,
          hospitalVisiblePriceFields: settings.hospitalVisiblePriceFields,
        }),
      });
      if (!res.ok) return notify("err", "Permission denied or save failed.");
      notify("ok", "Website branding updated.");
      },
      "save-branding"
    );
  }

  if (loading || !me) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4fbf9]">
        <IsomorphicEyesLoader label="Loading pharmacy dashboard..." size="lg" />
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: any; show: boolean }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard, show: true },
    { key: "medicines", label: "Products", icon: Pill, show: can("medicines:view") },
    { key: "publications", label: "Publish Stock", icon: Globe, show: can("publication:preview") || can("publication:history") },
    { key: "qr", label: "QR Code" + (can("domain:manage") ? " & Domains" : ""), icon: QrCode, show: can("qr:download") || can("domain:manage") },
    { key: "branding", label: "Branding", icon: Palette, show: can("branding:manage") },
    { key: "compliance", label: "Compliance", icon: ShieldCheck, show: can("licence:view") || can("pharmacist:view") },
    { key: "staff", label: "Staff", icon: Users, show: can("staff:view") },
    { key: "support", label: can("billing:view") ? "Billing & Support" : "Help & Support", icon: LifeBuoy, show: can("support:view") || can("billing:view") },
  ];

  const publicUrl =
    overview?.tenant?.publicUrl || (me.tenant ? `/sites/${me.tenant.slug}` : "/");

  const renderSidebar = () => (
    <div className="flex h-full flex-col rounded-2xl border border-emerald-950/5 bg-white p-4 text-slate-800 shadow-xs lg:rounded-3xl">
      <div className="flex items-center justify-between px-2 pb-6 pt-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {me.tenant?.logoUrl ? (
            <img
              src={me.tenant.logoUrl}
              alt={me.tenant.name}
              className="h-9 w-9 shrink-0 rounded-xl border border-slate-100 object-cover bg-white"
            />
          ) : (
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50"
              aria-label="Pharmacy logo placeholder"
            >
              <Plus className="h-5 w-5 text-red-500 stroke-[3]" />
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-sm font-bold leading-none text-[#073431]">
              {me.tenant?.name || "IsoPharmacy"}
            </div>
            <div className="mt-1 text-[10px] capitalize tracking-wide text-slate-400">
              {me.user.role?.replace(/_/g, " ")}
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

      <nav className="flex-1 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </div>
        {navItems
          .filter((i) => i.show)
          .map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  setTab(item.key);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                  active
                    ? "bg-[#073431] text-white shadow-sm font-semibold"
                    : "text-slate-600 hover:bg-[#eef7f5] hover:text-[#073431]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
      </nav>

      {/* Bottom Public Site Card */}
      {me.tenant && (
        <div className="mt-4 rounded-2xl border border-slate-100 bg-[#eef7f5] p-4">
          <div className="text-xs font-bold text-[#073431]">Public Website</div>
          <p className="mt-0.5 text-[11px] text-slate-600">
            {overview?.metrics?.publishedItemCount ?? 0} medicines live online.
          </p>
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#073431] py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            View Live Site <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      <button
        onClick={handleLogout}
        disabled={busyKey === "logout"}
        className="mt-3 flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
      >
        {busyKey === "logout" ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
        {busyKey === "logout" ? "Logging out..." : "Logout"}
      </button>
    </div>
  );

  const initials = me.user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#f4fbf9] text-slate-900 p-0 lg:p-4 lg:gap-5">
      <IsomorphicEyesOverlay open={Boolean(busyLabel)} label={busyLabel || "Working..."} />
      <BottomToast toast={toast} onClose={() => setToast(null)} />

      {/* Delete Medicine Confirmation Modal */}
      {deleteMedTarget && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl border border-red-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <Trash2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Delete medicine?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Permanently remove <strong>{deleteMedTarget.name}</strong> ({deleteMedTarget.sku}) and its internal stock records? Published snapshots remain unchanged until you publish again.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setDeleteMedTarget(null)}
              >
                Cancel
              </Button>
              <button
                type="button"
                disabled={Boolean(busyKey?.startsWith("delete-med-"))}
                onClick={async () => {
                  const id = deleteMedTarget.id;
                  await handleDeleteMedicine(id);
                  setDeleteMedTarget(null);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-red-600 px-5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyKey?.startsWith("delete-med-") ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                {busyKey?.startsWith("delete-med-") ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
        {renderSidebar()}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex p-3 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-64">{renderSidebar()}</aside>
        </div>
      )}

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
            <div className="min-w-0">
              <h1 className="truncate text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {tab === "medicines"
                  ? "Product List"
                  : tab === "overview"
                  ? "Overview"
                  : tab === "publications"
                  ? "Publish Public Stock"
                  : tab === "qr"
                  ? "QR Code"
                  : tab === "branding"
                  ? "Website Branding"
                  : tab === "compliance"
                  ? "Compliance Details"
                  : tab === "staff"
                  ? "Staff & Access"
                  : "Help & Support"}
              </h1>
              <p className="truncate text-xs text-slate-500">
                Let&apos;s check your pharmacy today
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block w-56">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={medSearch}
                onChange={(e) => {
                  setMedSearch(e.target.value);
                  if (tab !== "medicines" && e.target.value.trim()) setTab("medicines");
                }}
                placeholder="Search..."
                className="h-10 w-full rounded-full border border-slate-200/80 bg-white pl-10 pr-4 text-xs focus:border-[#0b2c2a] focus:outline-none shadow-xs"
              />
            </div>
            <NotificationBell
              unreadCount={
                (overview?.metrics?.isStale ? 1 : 0) +
                (overview?.notifications || []).filter((n: any) => !n.readAt).length
              }
              items={[
                ...(overview?.metrics?.isStale
                  ? [
                      {
                        id: "stale-reminder",
                        title: "Weekly Stock Publication Reminder",
                        message: overview.metrics.lastPublishedAt
                          ? `Last published ${formatDateTime(overview.metrics.lastPublishedAt)}. Review and publish a fresh snapshot.`
                          : "Publish your first public stock snapshot so customers can see your catalogue.",
                        type: "warning" as const,
                        onClick: () => setTab("publications"),
                      },
                    ]
                  : []),
                ...(overview?.notifications || []).map((n: any): BellNotificationItem => ({
                  id: String(n._id),
                  title: n.title,
                  message: n.message,
                  time: n.createdAt,
                  type: n.event === "stock_published" ? "success" : "info",
                })),
              ]}
            />
            <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white py-1 pl-1.5 pr-4 shadow-xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b2c2a] text-xs font-bold text-[#e1f885]">
                {initials}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-semibold text-slate-900">{me.user.name}</div>
                <div className="text-[10px] text-slate-500 capitalize">
                  {me.user.role?.replace(/_/g, " ")}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 space-y-5 px-3 pb-8 pt-2 sm:px-4 lg:px-2">
          {/* Top 3 KPI Row (shown on Overview & Medicines just like Pharmly!) */}
          {(tab === "overview" || tab === "medicines") && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Total Products</div>
                  <div className="mt-0.5 text-2xl font-bold text-slate-900">
                    {overview?.metrics?.totalMedicines ?? 0}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fef4cf] text-[#b58100]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Low Stock Items</div>
                  <div className="mt-0.5 text-2xl font-bold text-slate-900">
                    {overview?.metrics?.lowStockCount ?? 0}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#ffe4e4] text-[#d92d20]">
                  <X className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Out of Stock</div>
                  <div className="mt-0.5 text-2xl font-bold text-slate-900">
                    {overview?.metrics?.outOfStockCount ?? 0}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-5">
              {overview?.metrics?.isStale && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-amber-200 bg-[#fef4cf]/80 p-4 text-sm text-amber-950">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
                    <div>
                      <div className="font-semibold">Public Stock Reminder</div>
                      <div className="text-xs text-amber-900">
                        {overview.metrics.lastPublishedAt
                          ? `Last published ${formatDateTime(overview.metrics.lastPublishedAt)}.`
                          : "You have not published your first public stock snapshot yet."}
                      </div>
                    </div>
                  </div>
                  {can("publication:publish") && (
                    <button
                      onClick={() => setTab("publications")}
                      className="rounded-full bg-[#073431] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Publish Now
                    </button>
                  )}
                </div>
              )}

              {/* 4 Pastel KPI Cards */}
              <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-xs space-y-4">
                <h2 className="text-sm font-semibold text-[#073431]">
                  Pharmacy Stock Results
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <PastelKpiCard
                    tone="lime"
                    icon={<Package className="h-4 w-4" />}
                    label="Total Products"
                    value={overview?.metrics?.totalMedicines ?? 0}
                    sub="Internal master list"
                    onClick={() => setTab("medicines")}
                  />
                  <PastelKpiCard
                    tone="teal"
                    icon={<Globe className="h-4 w-4" />}
                    label="Published Online"
                    value={overview?.metrics?.publishedItemCount ?? 0}
                    sub={`Snapshot v${overview?.metrics?.latestVersion ?? 0}`}
                    onClick={() => setTab("publications")}
                  />
                  <PastelKpiCard
                    tone="coral"
                    icon={<AlertTriangle className="h-4 w-4" />}
                    label="Low / Out of Stock"
                    value={(overview?.metrics?.lowStockCount ?? 0) + (overview?.metrics?.outOfStockCount ?? 0)}
                    sub={`${overview?.metrics?.outOfStockCount ?? 0} out of stock`}
                    onClick={() => setTab("medicines")}
                  />
                  <PastelKpiCard
                    tone="lavender"
                    icon={<ShieldCheck className="h-4 w-4" />}
                    label="Licence Status"
                    value={(overview?.compliance?.licenceStatus || "pending").replace(/_/g, " ").slice(0, 12)}
                    sub="Platform review"
                    onClick={() => setTab("compliance")}
                  />
                </div>
              </div>

              {/* Clean Pastel Charts Row */}
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <PastelDonutChart
                    title="Internal Stock Breakdown"
                    totalLabel={overview?.metrics?.totalMedicines ?? 0}
                    segments={[
                      { label: "In Stock", value: overview?.metrics?.inStockCount ?? 0, color: "#a8ded6" },
                      { label: "Low Stock", value: overview?.metrics?.lowStockCount ?? 0, color: "#dcf5b0" },
                      { label: "Out Stock", value: overview?.metrics?.outOfStockCount ?? 0, color: "#fbc4c4" },
                      { label: "Published", value: overview?.metrics?.publishedItemCount ?? 0, color: "#c9c8fb" },
                    ]}
                  />
                </div>
                <div className="lg:col-span-7">
                  <PastelBarChart
                    title="Inventory Overview"
                    items={[
                      { label: "Total", value: overview?.metrics?.totalMedicines ?? 0, color: "#d8b4fe" },
                      { label: "In Stock", value: overview?.metrics?.inStockCount ?? 0, color: "#8ad3c9" },
                      { label: "Low", value: overview?.metrics?.lowStockCount ?? 0, color: "#c5ef86" },
                      { label: "Out", value: overview?.metrics?.outOfStockCount ?? 0, color: "#f9a8a8" },
                      { label: "Published", value: overview?.metrics?.publishedItemCount ?? 0, color: "#b6b4f8" },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* MEDICINES TABLE (Pharmly Style!) */}
          {tab === "medicines" && (
            <div className="space-y-4">
              {showAddMed && (
                <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Add New Product</h2>
                      <p className="text-[11px] text-slate-500">
                        Search below to auto-fill medicine details from India Catalog, openFDA &amp; NIH RxNorm.
                      </p>
                    </div>
                    <button onClick={() => setShowAddMed(false)} className="text-slate-400 hover:text-slate-700">
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Smart Medicine Auto-Fill Search */}
                  <div className="relative">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700" />
                      <Input
                        value={medLookupQuery}
                        onChange={(e) => setMedLookupQuery(e.target.value)}
                        placeholder="Search medicine name, salt or company (e.g., Dolo, Pan-D, Augmentin, Paracetamol)..."
                        className="border-emerald-200 bg-[#f4fbf9] pl-9 pr-9 focus:border-emerald-500 focus:bg-white"
                      />
                      {medLookupBusy && (
                        <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-emerald-700" />
                      )}
                    </div>

                    {medSuggestions.length > 0 && (
                      <div className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
                        {medSuggestions.map((s, idx) => (
                          <button
                            key={`${s.name}-${s.manufacturer}-${idx}`}
                            type="button"
                            onClick={() => applyMedicineSuggestion(s)}
                            className="flex w-full items-start justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-left transition-colors last:border-b-0 hover:bg-[#f4fbf9]"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-[#073431]">
                                {s.name}
                              </div>
                              <div className="truncate text-[11px] text-slate-500">
                                {[s.genericName, s.manufacturer, s.strength, s.packSize]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </div>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                s.source === "India Catalog"
                                  ? "bg-emerald-50 text-emerald-800"
                                  : s.source === "openFDA"
                                  ? "bg-blue-50 text-blue-800"
                                  : "bg-violet-50 text-violet-800"
                              }`}
                            >
                              {s.source}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleAddMedicine} className="grid gap-3 sm:grid-cols-3">
                    <Input required placeholder="Medicine Name *" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} />
                    <Input required placeholder="SKU *" value={newMed.sku} onChange={(e) => setNewMed({ ...newMed, sku: e.target.value.toUpperCase() })} />
                    <Input placeholder="Generic / Salt" value={newMed.genericName} onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })} />
                    <Input placeholder="Brand Name" value={newMed.brandName} onChange={(e) => setNewMed({ ...newMed, brandName: e.target.value })} />
                    <Input placeholder="Manufacturer" value={newMed.manufacturer} onChange={(e) => setNewMed({ ...newMed, manufacturer: e.target.value })} />
                    <Input placeholder="Strength (e.g., 500mg)" value={newMed.strength} onChange={(e) => setNewMed({ ...newMed, strength: e.target.value })} />
                    <Input placeholder="Category" value={newMed.category} onChange={(e) => setNewMed({ ...newMed, category: e.target.value })} />
                    <Input type="number" min={0} placeholder="Initial Qty" value={newMed.quantity} onChange={(e) => setNewMed({ ...newMed, quantity: Number(e.target.value) })} />
                    <Input type="number" step="0.01" placeholder="Public Price / MRP (₹)" value={newMed.publicPrice} onChange={(e) => setNewMed({ ...newMed, publicPrice: e.target.value })} />
                    <div className="sm:col-span-3 flex justify-end gap-2">
                      <Button type="button" variant="outline" className="rounded-full" onClick={() => setShowAddMed(false)}>Cancel</Button>
                      <button
                        type="submit"
                        disabled={busyKey === "add-med"}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f885] px-5 py-2 text-xs font-bold text-[#0b2c2a] hover:brightness-95 disabled:opacity-60"
                      >
                        {busyKey === "add-med" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        {busyKey === "add-med" ? "Saving..." : "Save Product"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {editingMed && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#073431]">
                      Edit Medicine: {editingMed.name}
                    </h2>
                    <button
                      onClick={() => setEditingMed(null)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <form onSubmit={handleSaveEditMedicine} className="grid gap-3 sm:grid-cols-3">
                    <Input required placeholder="Medicine Name *" value={editingMed.name} onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })} />
                    <Input required placeholder="SKU *" value={editingMed.sku} onChange={(e) => setEditingMed({ ...editingMed, sku: e.target.value.toUpperCase() })} />
                    <Input placeholder="Generic / Salt" value={editingMed.genericName} onChange={(e) => setEditingMed({ ...editingMed, genericName: e.target.value })} />
                    <Input placeholder="Brand Name" value={editingMed.brandName} onChange={(e) => setEditingMed({ ...editingMed, brandName: e.target.value })} />
                    <Input placeholder="Manufacturer" value={editingMed.manufacturer} onChange={(e) => setEditingMed({ ...editingMed, manufacturer: e.target.value })} />
                    <Input placeholder="Strength" value={editingMed.strength} onChange={(e) => setEditingMed({ ...editingMed, strength: e.target.value })} />
                    <Input placeholder="Category" value={editingMed.category} onChange={(e) => setEditingMed({ ...editingMed, category: e.target.value })} />
                    <Input type="number" min={0} placeholder="Quantity" value={editingMed.quantity} onChange={(e) => setEditingMed({ ...editingMed, quantity: Number(e.target.value) })} />
                    <Input type="number" step="0.01" placeholder="Public Price / MRP (₹)" value={editingMed.publicPrice} onChange={(e) => setEditingMed({ ...editingMed, publicPrice: e.target.value })} />
                    <div className="sm:col-span-3 flex flex-wrap justify-end gap-2">
                      <Button type="button" variant="outline" className="rounded-full" onClick={() => setEditingMed(null)}>
                        Cancel
                      </Button>
                      <button
                        type="submit"
                        disabled={busyKey === "edit-med"}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#073431] px-5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                      >
                        {busyKey === "edit-med" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                        {busyKey === "edit-med" ? "Saving..." : "Save Changes"}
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
                      value={medSearch}
                      onChange={(e) => setMedSearch(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && loadMedicines()}
                      placeholder="Search medicine or SKU..."
                      className="h-10 w-full rounded-full border border-slate-200 bg-[#f8faf9] pl-10 pr-4 text-xs focus:border-[#0b2c2a] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {can("medicines:create") && (
                      <button
                        onClick={() => setShowAddMed((v) => !v)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#e1f885] px-5 text-xs font-bold text-[#0b2c2a] hover:brightness-95"
                      >
                        <Plus className="h-4 w-4" /> Add New Product
                      </button>
                    )}
                    {can("medicines:import") && (
                      <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        {busyKey === "import-excel" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                        {busyKey === "import-excel" ? "Importing..." : "Import"}
                        <input type="file" accept=".xlsx" className="hidden" disabled={busyKey === "import-excel"} onChange={handleExcelImport} />
                      </label>
                    )}
                    {can("medicines:export") && (
                      <a
                        href="/api/tenant/medicines/export"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" /> Export
                      </a>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                      <tr>
                        <th className="rounded-l-lg px-4 py-3">SKU</th>
                        <th className="px-4 py-3">Product Name</th>
                        <th className="px-4 py-3">Quantity</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="rounded-r-lg px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {medicines.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 text-xs font-medium text-slate-500">{m.sku}</td>
                          <td className="px-4 py-3.5">
                            <span className="font-semibold text-slate-900">{m.name}</span>
                            {m.strength && <span className="ml-1.5 text-xs text-slate-500">{m.strength}</span>}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold">
                              <span>{m.stock?.quantity ?? 0} Units</span>
                              {can("stock:update") && (
                                <>
                                  <button
                                    disabled={busyKey === `stock-dec-${m.id}`}
                                    onClick={() => handleStockAdjust(m.id, (m.stock?.quantity ?? 0) - 1, undefined, `stock-dec-${m.id}`)}
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-100 disabled:opacity-60"
                                  >
                                    {busyKey === `stock-dec-${m.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : "-"}
                                  </button>
                                  <button
                                    disabled={busyKey === `stock-inc-${m.id}`}
                                    onClick={() => handleStockAdjust(m.id, (m.stock?.quantity ?? 0) + 5, undefined, `stock-inc-${m.id}`)}
                                    className="inline-flex h-6 items-center justify-center rounded-full border border-slate-200 px-2 hover:bg-slate-100 disabled:opacity-60"
                                  >
                                    {busyKey === `stock-inc-${m.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : "+5"}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                            {m.publicPrice != null ? formatInr(m.publicPrice) : "-"}
                          </td>
                          <td className="px-4 py-3.5">
                            <StockPill status={m.stock?.availability || "out_of_stock"} />
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {can("stock:update") && m.stock?.availability !== "out_of_stock" && (
                                <button
                                  disabled={busyKey === `stock-out-${m.id}`}
                                  onClick={() => handleStockAdjust(m.id, 0, "out_of_stock", `stock-out-${m.id}`)}
                                  className="inline-flex h-8 items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 text-[11px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                                  title="Mark out of stock immediately"
                                >
                                  {busyKey === `stock-out-${m.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <Ban className="h-3 w-3" />}
                                  Out
                                </button>
                              )}
                              {can("medicines:edit") && (
                                <button
                                  onClick={() =>
                                    setEditingMed({
                                      id: m.id,
                                      name: m.name || "",
                                      sku: m.sku || "",
                                      genericName: m.genericName || "",
                                      brandName: m.brandName || "",
                                      manufacturer: m.manufacturer || "",
                                      strength: m.strength || "",
                                      category: m.category || "General",
                                      publicPrice: m.publicPrice != null ? String(m.publicPrice) : "",
                                      internalPurchasePrice:
                                        m.internalPurchasePrice != null
                                          ? String(m.internalPurchasePrice)
                                          : "",
                                      quantity: m.stock?.quantity ?? 0,
                                    })
                                  }
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#073431]"
                                  aria-label="Edit medicine"
                                  title="Edit medicine"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {can("medicines:delete") && (
                                <button
                                  onClick={() => setDeleteMedTarget({ id: m.id, name: m.name, sku: m.sku })}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600"
                                  aria-label="Delete medicine"
                                  title="Delete medicine permanently"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {medicines.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                            No products yet. Click &ldquo;Add New Product&rdquo; or import Excel.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PUBLISH STOCK */}
          {tab === "publications" && (
            <div className="space-y-5">
              {can("publication:publish") && (
                <div className="rounded-2xl bg-[#0b2c2a] p-6 text-white shadow-sm space-y-4">
                  <div>
                    <h2 className="text-lg font-bold">Publish Public Stock Snapshot</h2>
                    <p className="mt-1 text-xs text-emerald-100/80">
                      {preview
                        ? `${preview.totalCount} publishable medicine(s) ready (${preview.inStockCount} in/low stock). Internal notes & supplier info never go public.`
                        : "Loading preview..."}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <input
                      placeholder="Optional note (e.g., Weekly Monday refresh)"
                      value={pubNotes}
                      onChange={(e) => setPubNotes(e.target.value)}
                      className="h-10 flex-1 min-w-[220px] rounded-full border border-white/20 bg-white/10 px-4 text-xs text-white placeholder:text-emerald-100/60 focus:outline-none"
                    />
                    <button
                      disabled={busyKey === "publish-stock"}
                      onClick={handlePublishStock}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#e1f885] px-6 text-xs font-bold text-[#0b2c2a] hover:brightness-95 disabled:opacity-60"
                    >
                      {busyKey === "publish-stock" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                      {busyKey === "publish-stock" ? "Publishing..." : "Publish Stock Now"}
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <History className="h-4 w-4" /> Publication History (Immutable)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                      <tr>
                        <th className="rounded-l-lg px-4 py-3">Version</th>
                        <th className="px-4 py-3">Published At</th>
                        <th className="px-4 py-3">Items</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="rounded-r-lg px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {publications.map((pub) => (
                        <tr key={pub.id}>
                          <td className="px-4 py-3 font-bold">v{pub.version}</td>
                          <td className="px-4 py-3 text-slate-500">{formatDateTime(pub.publishedAt)}</td>
                          <td className="px-4 py-3">{pub.itemCount} ({pub.inStockCount} available)</td>
                          <td className="px-4 py-3"><StockPill status={pub.status} /></td>
                          <td className="px-4 py-3 text-right">
                            {pub.status !== "active" && can("publication:rollback") && (
                              <button
                                disabled={busyKey === `rollback-${pub.id}`}
                                onClick={() => handleRollback(pub.id)}
                                className="inline-flex h-7 items-center gap-1 rounded-full border border-slate-200 px-3 text-[11px] font-semibold hover:bg-slate-50 disabled:opacity-60"
                              >
                                {busyKey === `rollback-${pub.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
                                {busyKey === `rollback-${pub.id}` ? "Restoring..." : "Restore"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* QR CODE & OPTIONAL DOMAINS */}
          {tab === "qr" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Download Pharmacy QR Codes</h2>
                  <p className="text-xs text-slate-500">Links strictly to your public website: <code>{publicUrl}</code></p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href="/api/tenant/qr?format=png" className="inline-flex h-10 items-center rounded-full bg-[#e1f885] px-5 text-xs font-bold text-[#0b2c2a]">Download PNG</a>
                  <a href="/api/tenant/qr?format=svg" className="inline-flex h-10 items-center rounded-full border border-slate-200 px-5 text-xs font-semibold">Download SVG</a>
                  <a href="/api/tenant/qr?format=pdf" className="inline-flex h-10 items-center rounded-full border border-slate-200 px-5 text-xs font-semibold">Download A4 Poster (PDF)</a>
                </div>
              </div>

              {can("domain:manage") && (
                <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-4">
                  <h2 className="text-sm font-bold text-slate-900">Domains</h2>
                  {domains.map((d) => (
                    <div key={d._id} className="flex justify-between items-center rounded-xl border border-slate-200 p-3 text-sm">
                      <span className="font-medium">{d.hostname}</span>
                      <StockPill status={d.status} />
                    </div>
                  ))}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await withBusy("Adding domain...", async () => {
                        const res = await fetch("/api/tenant/domains", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ hostname: newDomain }),
                        });
                        if (res.ok) {
                          notify("ok", "Domain submitted.");
                          setNewDomain("");
                          await loadDomains();
                        } else {
                          const d = await res.json().catch(() => ({}));
                          notify("err", d.error || "Could not add domain.");
                        }
                      }, "add-domain");
                    }}
                    className="flex gap-2"
                  >
                    <Input placeholder="mypharmacy.in" value={newDomain} onChange={(e) => setNewDomain(e.target.value)} />
                    <button type="submit" disabled={busyKey === "add-domain"} className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f885] px-5 text-xs font-bold text-[#0b2c2a] disabled:opacity-60">
                      {busyKey === "add-domain" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {busyKey === "add-domain" ? "Adding..." : "Add"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* BRANDING (only visible if unlocked by Super Admin) */}
          {tab === "branding" && settings && can("branding:manage") && (
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-xs space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {BUILT_IN_TEMPLATES.map((tpl) => (
                  <LiveTemplateCard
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
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((p) => (
                  <button key={p.name} type="button" onClick={() => setSettings({ ...settings, primaryColor: p.primary, secondaryColor: p.secondary })} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: p.primary }} />{p.name}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Website Language</Label>
                  <select
                    value={settings.language === "hi" ? "hi" : "en"}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi - Complete Website)</option>
                  </select>
                </div>
                <div className="space-y-1"><Label>Website Title</Label><Input value={settings.websiteTitle || ""} onChange={(e) => setSettings({ ...settings, websiteTitle: e.target.value })} /></div>
                <div className="space-y-1"><Label>Primary Color</Label><Input value={settings.primaryColor || ""} onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })} /></div>
                <div className="space-y-1"><Label>Owner Photo URL</Label><Input value={settings.ownerPhotoUrl || ""} onChange={(e) => setSettings({ ...settings, ownerPhotoUrl: e.target.value })} placeholder="https://..." /></div>
                <div className="space-y-1 sm:col-span-2">
                  <Label>Medical Shop Photos (URLs, one per line, max 6)</Label>
                  <Textarea
                    rows={3}
                    value={(settings.shopPhotoUrls || []).join("\n")}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        shopPhotoUrls: e.target.value
                          .split(/\r?\n/)
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .slice(0, 6),
                      })
                    }
                    placeholder={"https://example.com/shop-front.jpg\nhttps://example.com/counter.jpg"}
                  />
                </div>
                <div className="space-y-1 sm:col-span-2"><Label>Hero Headline</Label><Input value={settings.heroHeadline || ""} onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })} /></div>
                <div className="space-y-1 sm:col-span-2"><Label>About</Label><Textarea value={settings.aboutContent || ""} onChange={(e) => setSettings({ ...settings, aboutContent: e.target.value })} /></div>
              </div>
              {me.tenant?.pharmacyType === "hospital" && (
                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  {HOSPITAL_PRICE_FIELD_OPTIONS.map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2">
                      <input type="checkbox" checked={(settings.hospitalVisiblePriceFields || []).includes(opt.key)} onChange={(e) => {
                        const s = new Set<string>(settings.hospitalVisiblePriceFields || []);
                        if (e.target.checked) s.add(opt.key); else s.delete(opt.key);
                        setSettings({ ...settings, hospitalVisiblePriceFields: Array.from(s) });
                      }} />
                      {opt.label}
                    </label>
                  ))}
                </div>
              )}
              <button
                onClick={handleSaveBranding}
                disabled={busyKey === "save-branding"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f885] px-6 py-2.5 text-xs font-bold text-[#0b2c2a] hover:brightness-95 disabled:opacity-60"
              >
                {busyKey === "save-branding" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                {busyKey === "save-branding" ? "Saving..." : "Save Branding"}
              </button>
            </div>
          )}

          {/* COMPLIANCE */}
          {tab === "compliance" && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-bold">Drug Licences</h2>
                {(compliance.licences || []).map((l: any) => (
                  <div key={l._id} className="rounded-xl border border-slate-200 p-3 text-sm flex justify-between">
                    <div><div className="font-semibold">{l.licenceNumber}</div><div className="text-xs text-slate-500">{l.licenceType}</div></div>
                    <StockPill status={l.verificationStatus} />
                  </div>
                ))}
                {can("licence:manage") && (
                  <form onSubmit={async (e) => { e.preventDefault(); await withBusy("Submitting licence...", async () => { const r = await fetch("/api/tenant/compliance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "licence", ...newLic }) }); if (r.ok) { notify("ok", "Licence submitted."); setNewLic({ licenceNumber: "", licenceType: "Form 20 / 21 Retail", holderName: "" }); await loadCompliance(); } else { notify("err", "Failed to submit licence."); } }, "add-licence"); }} className="space-y-2 border-t pt-3">
                    <Input required placeholder="Licence Number" value={newLic.licenceNumber} onChange={(e) => setNewLic({ ...newLic, licenceNumber: e.target.value })} />
                    <Input required placeholder="Holder Name" value={newLic.holderName} onChange={(e) => setNewLic({ ...newLic, holderName: e.target.value })} />
                    <button type="submit" disabled={busyKey === "add-licence"} className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f885] px-4 py-2 text-xs font-bold text-[#0b2c2a] disabled:opacity-60">
                      {busyKey === "add-licence" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {busyKey === "add-licence" ? "Submitting..." : "Add Licence"}
                    </button>
                  </form>
                )}
              </div>
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-3">
                <h2 className="text-sm font-bold">Pharmacists</h2>
                {(compliance.pharmacists || []).map((p: any) => (
                  <div key={p._id} className="rounded-xl border border-slate-200 p-3 text-sm flex justify-between">
                    <div><div className="font-semibold">{p.fullName}</div><div className="text-xs text-slate-500">Reg: {p.registrationNumber}</div></div>
                    <StockPill status={p.verificationStatus} />
                  </div>
                ))}
                {can("pharmacist:manage") && (
                  <form onSubmit={async (e) => { e.preventDefault(); await withBusy("Submitting pharmacist...", async () => { const r = await fetch("/api/tenant/compliance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "pharmacist", ...newPharm }) }); if (r.ok) { notify("ok", "Pharmacist submitted."); setNewPharm({ fullName: "", registrationNumber: "", pharmacyCouncil: "Uttar Pradesh Pharmacy Council", publicDisplayConsent: false }); await loadCompliance(); } else { notify("err", "Failed to submit pharmacist."); } }, "add-pharmacist"); }} className="space-y-2 border-t pt-3">
                    <Input required placeholder="Pharmacist Name" value={newPharm.fullName} onChange={(e) => setNewPharm({ ...newPharm, fullName: e.target.value })} />
                    <Input required placeholder="Registration Number" value={newPharm.registrationNumber} onChange={(e) => setNewPharm({ ...newPharm, registrationNumber: e.target.value })} />
                    <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={newPharm.publicDisplayConsent} onChange={(e) => setNewPharm({ ...newPharm, publicDisplayConsent: e.target.checked })} /> DPDP Consent Granted</label>
                    <button type="submit" disabled={busyKey === "add-pharmacist"} className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f885] px-4 py-2 text-xs font-bold text-[#0b2c2a] disabled:opacity-60">
                      {busyKey === "add-pharmacist" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {busyKey === "add-pharmacist" ? "Submitting..." : "Add Pharmacist"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* STAFF (only if unlocked) */}
          {tab === "staff" && can("staff:view") && (
            <div className="space-y-4">
              {can("staff:manage") && (
                <form onSubmit={async (e) => { e.preventDefault(); await withBusy("Adding staff member...", async () => { const r = await fetch("/api/tenant/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newStaff) }); if (r.ok) { notify("ok", "Staff added."); setNewStaff({ name: "", email: "", password: "", role: "pharmacy_staff" }); await loadStaff(); } else { notify("err", "Could not add staff."); } }, "add-staff"); }} className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs grid gap-3 sm:grid-cols-4">
                  <Input required placeholder="Name" value={newStaff.name} onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} />
                  <Input required type="email" placeholder="Email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} />
                  <Input required type="password" minLength={10} placeholder="Password (10+)" value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} />
                  <button type="submit" disabled={busyKey === "add-staff"} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#e1f885] text-xs font-bold text-[#0b2c2a] disabled:opacity-60">
                    {busyKey === "add-staff" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {busyKey === "add-staff" ? "Adding..." : "Add Staff"}
                  </button>
                </form>
              )}
              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-2">
                {members.map((m) => (
                  <div key={m.id} className="flex justify-between rounded-xl border border-slate-200 p-3 text-sm">
                    <div><div className="font-semibold">{m.user?.name}</div><div className="text-xs text-slate-500">{m.user?.email}</div></div>
                    <StockPill status={m.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUPPORT / BILLING */}
          {tab === "support" && (
            <div className="space-y-5">
              {can("billing:view") && billing?.subscription && (
                <div className="rounded-2xl bg-[#0b2c2a] p-5 text-white">
                  <div className="text-xs text-emerald-100/80 uppercase">Current Plan</div>
                  <div className="mt-1 text-xl font-bold capitalize">{billing.subscription.planKey} Plan</div>
                  <div className="text-xs text-emerald-100/70">Status: {billing.subscription.status} • Renewal: {formatDateTime(billing.subscription.currentPeriodEnd)}</div>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-xs space-y-4">
                <h2 className="text-sm font-bold">Contact Support</h2>
                <form onSubmit={async (e) => { e.preventDefault(); await withBusy("Submitting support ticket...", async () => { const r = await fetch("/api/tenant/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newTicket) }); if (r.ok) { notify("ok", "Ticket submitted."); setNewTicket({ subject: "", message: "" }); await loadSupportBilling(); } else { notify("err", "Could not submit ticket."); } }, "submit-ticket"); }} className="space-y-3">
                  <Input required placeholder="Subject" value={newTicket.subject} onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })} />
                  <Textarea required placeholder="Describe your request..." value={newTicket.message} onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })} />
                  <button type="submit" disabled={busyKey === "submit-ticket"} className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f885] px-5 py-2 text-xs font-bold text-[#0b2c2a] disabled:opacity-60">
                    {busyKey === "submit-ticket" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {busyKey === "submit-ticket" ? "Submitting..." : "Submit Ticket"}
                  </button>
                </form>
                <div className="space-y-2 border-t pt-4">
                  {tickets.map((t) => (
                    <div key={t._id} className="rounded-xl border border-slate-200 p-3 text-sm">
                      <div className="flex justify-between"><strong>{t.subject}</strong><StockPill status={t.status} /></div>
                      <p className="mt-1 text-xs text-slate-600">{t.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
