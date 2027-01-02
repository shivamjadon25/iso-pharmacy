"use client";

import { useState } from "react";
import {
  Globe,
  AlertTriangle,
  Package,
  ShieldCheck,
  LayoutDashboard,
  Pill,
  QrCode,
  Search,
  CheckCircle2,
  History,
  Download,
} from "lucide-react";
import { BUILT_IN_TEMPLATES } from "@/lib/constants";
import { LiveTemplateCard } from "@/components/templates/LiveTemplateCard";
import { usePlatformLang } from "@/components/landing/PlatformLangContext";
import {
  PastelBarChart,
  PastelDonutChart,
  PastelKpiCard,
} from "@/components/dashboard/PastelCharts";

type DemoTab = "overview" | "products" | "publish" | "qr";

const DEMO_INITIAL_PRODUCTS = [
  { sku: "PAR500", name: "Paracetamol 500mg", category: "Fever & Pain", qty: 120, price: 32 },
  { sku: "CET10", name: "Cetirizine 10mg", category: "Allergy", qty: 45, price: 22 },
  { sku: "ORS21", name: "ORS Electrolyte Sachet", category: "Hydration", qty: 8, price: 23 },
  { sku: "VITD3", name: "Vitamin D3 60K IU", category: "Vitamins", qty: 0, price: 115 },
];

export function DashboardShowcase() {
  const [tab, setTab] = useState<DemoTab>("overview");
  const [products, setProducts] = useState(DEMO_INITIAL_PRODUCTS);
  const [search, setSearch] = useState("");
  const [pubVersion, setPubVersion] = useState(4);
  const [pubNotice, setPubNotice] = useState("");

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  function adjustDemoQty(sku: string, delta: number) {
    setProducts((prev) =>
      prev.map((p) =>
        p.sku === sku ? { ...p, qty: Math.max(0, p.qty + delta) } : p
      )
    );
  }

  function statusFor(qty: number) {
    if (qty <= 0) return { label: "Out of stock", cls: "bg-[#ffe1e1] text-[#b42318]" };
    if (qty <= 10) return { label: "Low stock", cls: "bg-[#fef4cf] text-[#9b6a00]" };
    return { label: "In stock", cls: "bg-[#dff7e7] text-[#176c3f]" };
  }

  const navItems: { key: DemoTab; label: string; icon: any }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "products", label: "Products", icon: Pill },
    { key: "publish", label: "Publish Stock", icon: Globe },
    { key: "qr", label: "QR Code", icon: QrCode },
  ];

  const inStockCount = products.filter((p) => p.qty > 10).length;
  const lowCount = products.filter((p) => p.qty > 0 && p.qty <= 10).length;
  const outCount = products.filter((p) => p.qty === 0).length;

  return (
    <div className="space-y-3">
      <p className="text-center text-xs font-medium text-slate-500">
        Interactive preview: click any sidebar menu below to explore the dashboard
      </p>

      {/* Browser Frame Mockup */}
      <div className="w-full max-w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-[#f4fbf9] shadow-2xl shadow-emerald-950/10 sm:rounded-3xl">
        {/* Window Chrome */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-3 py-2 sm:px-4 sm:py-2.5">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400 sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-amber-400 sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-emerald-400 sm:h-2.5 sm:w-2.5" />
          </div>
          <div className="min-w-0 truncate rounded-full border border-slate-200/70 bg-[#f4fbf9] px-3 py-1 text-[10px] font-medium text-slate-500 sm:px-4 sm:text-[11px]">
            pharmacy.isomorphic.in/dashboard{tab === "overview" ? "" : `/${tab}`}
          </div>
          <div className="hidden w-10 shrink-0 sm:block" />
        </div>

        <div className="grid gap-3 p-3 sm:gap-4 sm:p-5 lg:grid-cols-12">
          {/* Interactive Sidebar (horizontal pills on mobile, vertical sidebar on desktop) */}
          <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-2.5 sm:p-3 lg:col-span-3 flex flex-col gap-2">
            <div className="hidden lg:flex mb-2 items-center gap-2 px-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 font-bold text-sm">
                +
              </div>
              <span className="text-xs font-bold text-[#073431]">
                Your Medical Store
              </span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition-all sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs ${
                      active
                        ? "bg-[#073431] text-white shadow-sm font-semibold"
                        : "text-slate-600 hover:bg-[#eef7f5] hover:text-[#073431]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Content Area */}
          <div className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-9 min-h-[280px] sm:min-h-[340px]">
            {tab === "overview" && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
                  <PastelKpiCard
                    tone="lime"
                    icon={<Package className="h-3.5 w-3.5" />}
                    label="Total Products"
                    value={products.length}
                    sub="Demo internal list"
                    onClick={() => setTab("products")}
                  />
                  <PastelKpiCard
                    tone="teal"
                    icon={<Globe className="h-3.5 w-3.5" />}
                    label="Published Live"
                    value={products.length}
                    sub={`Snapshot v${pubVersion}`}
                    onClick={() => setTab("publish")}
                  />
                  <PastelKpiCard
                    tone="coral"
                    icon={<AlertTriangle className="h-3.5 w-3.5" />}
                    label="Low / Out"
                    value={lowCount + outCount}
                    sub={`${outCount} out of stock`}
                    onClick={() => setTab("products")}
                  />
                  <PastelKpiCard
                    tone="lavender"
                    icon={<ShieldCheck className="h-3.5 w-3.5" />}
                    label="Licence"
                    value="Verified"
                    sub="Reviewed"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <PastelDonutChart
                      title="Stock Distribution"
                      totalLabel={products.length}
                      segments={[
                        { label: "In Stock", value: inStockCount, color: "#a8ded6" },
                        { label: "Low Stock", value: lowCount, color: "#dcf5b0" },
                        { label: "Out Stock", value: outCount, color: "#fbc4c4" },
                        { label: "Snapshot", value: pubVersion, color: "#c9c8fb" },
                      ]}
                    />
                  </div>
                  <div className="md:col-span-7">
                    <PastelBarChart
                      title="Inventory Units"
                      items={products.map((p, idx) => ({
                        label: p.category.split(" ")[0] || p.sku,
                        value: p.qty,
                        color: ["#fbc4c4", "#d8b4fe", "#c5ef86", "#8ad3c9"][idx % 4] || "#8ad3c9",
                      }))}
                    />
                  </div>
                </div>
              </>
            )}

            {tab === "products" && (
              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search demo medicines..."
                      className="h-9 w-full rounded-full border border-slate-200 bg-[#f4fbf9] pl-8 pr-3 text-xs focus:outline-none focus:border-[#073431]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Try clicking +5 / -5 to update internal stock
                  </span>
                </div>

                <div className="-mx-1 overflow-x-auto px-1">
                  <table className="w-full min-w-[460px] text-left text-xs">
                    <thead className="bg-[#eef1ef] text-[11px] font-semibold text-slate-600">
                      <tr>
                        <th className="rounded-l-lg px-3 py-2.5">SKU</th>
                        <th className="px-3 py-2.5">Medicine</th>
                        <th className="px-3 py-2.5">Qty</th>
                        <th className="px-3 py-2.5">Price</th>
                        <th className="rounded-r-lg px-3 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((p) => {
                        const st = statusFor(p.qty);
                        return (
                          <tr key={p.sku}>
                            <td className="px-3 py-3 text-slate-500">{p.sku}</td>
                            <td className="px-3 py-3 font-semibold text-slate-900">{p.name}</td>
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-1.5">
                                <span className="w-8 font-bold">{p.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => adjustDemoQty(p.sku, -5)}
                                  className="h-6 px-2 rounded-full border border-slate-200 hover:bg-slate-100"
                                >
                                  -5
                                </button>
                                <button
                                  type="button"
                                  onClick={() => adjustDemoQty(p.sku, 5)}
                                  className="h-6 px-2 rounded-full border border-slate-200 hover:bg-slate-100"
                                >
                                  +5
                                </button>
                              </div>
                            </td>
                            <td className="px-3 py-3">₹{p.price}</td>
                            <td className="px-3 py-3">
                              <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${st.cls}`}>
                                {st.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "publish" && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[#073431] p-5 text-white space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold">
                        Publish Immutable Stock Snapshot
                      </div>
                      <p className="text-xs text-emerald-100/80">
                        Internal stock changes never alter your public site until you click Publish.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPubVersion((v) => v + 1);
                        setPubNotice(`Published snapshot v${pubVersion + 1} with ${products.length} medicines!`);
                        setTimeout(() => setPubNotice(""), 3000);
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#dcf5b0] px-4 text-xs font-bold text-[#073431] hover:brightness-95"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Publish Stock Now
                    </button>
                  </div>
                  {pubNotice && (
                    <div className="rounded-xl bg-white/15 px-3 py-2 text-xs text-[#dcf5b0]">
                      {pubNotice}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#073431]">
                    <History className="h-3.5 w-3.5" /> Snapshot History
                  </div>
                  {[pubVersion, pubVersion - 1, Math.max(1, pubVersion - 2)].map(
                    (ver, idx) => (
                      <div
                        key={`${ver}-${idx}`}
                        className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2.5 text-xs"
                      >
                        <span className="font-bold">v{ver}</span>
                        <span className="text-slate-500">
                          {products.length} medicines sanitized
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            idx === 0
                              ? "bg-[#dff7e7] text-[#176c3f]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {idx === 0 ? "Active" : "Superseded"}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {tab === "qr" && (
              <div className="grid gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:grid-cols-12 items-center">
                <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-[#f4fbf9] p-6">
                  <QrCode className="h-24 w-24 text-[#073431]" />
                  <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    your-pharmacy.pharmacy.isomorphic.in
                  </span>
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <div className="text-base font-bold text-[#073431]">
                    Printable A4 Pharmacy Poster
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Every pharmacy gets instant high-resolution QR downloads linking exclusively to its public website.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcf5b0] px-3.5 py-1.5 text-xs font-bold text-[#073431]">
                      <Download className="h-3.5 w-3.5" /> PNG
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                      <Download className="h-3.5 w-3.5" /> SVG
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                      <Download className="h-3.5 w-3.5" /> A4 PDF Poster
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TemplateGallerySection() {
  const { t } = usePlatformLang();
  const [filter, setFilter] = useState<"all" | "retail" | "hospital">("all");
  const retailCount = BUILT_IN_TEMPLATES.filter((t) => t.category === "retail").length;
  const hospitalCount = BUILT_IN_TEMPLATES.filter((t) => t.category === "hospital").length;
  const visible = BUILT_IN_TEMPLATES.filter(
    (tpl) => filter === "all" || tpl.category === filter
  );
  // Duplicate array so the horizontal infinite slider loops seamlessly
  const slidingItems = [...visible, ...visible];

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            {t("Template Library", "वेबसाइट डिज़ाइन गैलरी")}
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#073431] sm:text-4xl">
            {t(
              `${BUILT_IN_TEMPLATES.length} Modern, Mobile-First Designs`,
              `${BUILT_IN_TEMPLATES.length} आधुनिक, मोबाइल-फ्रेंडली डिज़ाइन`
            )}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-slate-600">
            {t(
              "Auto-sliding previews in English & Hindi with integrated owner portraits, shop photo galleries, and published stock catalogues. Hover any template to pause.",
              "अंग्रेज़ी व हिंदी में अपने-आप चलने वाले प्रीव्यू: मालिक की फोटो, दुकान की तस्वीरों और प्रकाशित स्टॉक सूची के साथ। रोकने के लिए किसी भी डिज़ाइन पर कर्सर रखें।"
            )}
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-full border border-slate-200 bg-white p-1 shadow-xs">
          {(["all", "retail", "hospital"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-all ${
                filter === f
                  ? "bg-[#073431] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {f === "all"
                ? t(`All (${BUILT_IN_TEMPLATES.length})`, `सभी (${BUILT_IN_TEMPLATES.length})`)
                : f === "retail"
                ? t(`Retail (${retailCount})`, `रिटेल (${retailCount})`)
                : t(`Hospital (${hospitalCount})`, `अस्पताल (${hospitalCount})`)}
            </button>
          ))}
        </div>
      </div>

      {/* Horizontal Auto-Sliding Carousel */}
      <div className="relative -mx-4 overflow-hidden px-4 sm:-mx-6 sm:px-6">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-16" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-16" />

        <div key={filter} className="iso-templates-track py-2">
          {slidingItems.map((tpl, idx) => (
            <div
              key={`${tpl.key}-${idx}`}
              className="w-[276px] shrink-0 sm:w-[340px]"
            >
              <LiveTemplateCard template={tpl} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
