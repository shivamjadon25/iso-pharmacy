"use client";

import { useEffect, useState } from "react";
import {
  Search,
  AlertTriangle,
  Package,
  Clock,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  LayoutGrid,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getSiteStrings, type SiteLanguage } from "@/lib/i18n/site-strings";
import { formatDateTime, formatInr } from "@/lib/utils";

export interface PublicCatalogueItem {
  _id?: string;
  name: string;
  brandName?: string;
  genericName?: string;
  manufacturer?: string;
  strength?: string;
  dosageForm?: string;
  packSize?: string;
  category?: string;
  availability: "in_stock" | "low_stock" | "out_of_stock" | "on_request";
  publicPrice?: number | null;
  priceCategory?: string;
  disclosedPurchasePrice?: number | null;
}

export interface PublicCatalogueData {
  publication: {
    id: string;
    version: number;
    publishedAt: string | Date;
    publishedByName: string;
    itemCount: number;
    inStockCount: number;
  } | null;
  items: PublicCatalogueItem[];
  categories: string[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  isStale: boolean;
}

export function PublicCatalogue({
  slug,
  initialData,
  primaryColor,
  showPrices = true,
  showAvailability = true,
  isHospital = false,
  hospitalVisibleFields = [],
  previewOnly = false,
  language = "en",
}: {
  slug: string;
  initialData: PublicCatalogueData;
  primaryColor: string;
  showPrices?: boolean;
  showAvailability?: boolean;
  isHospital?: boolean;
  hospitalVisibleFields?: string[];
  previewOnly?: boolean;
  language?: SiteLanguage;
}) {
  const t = getSiteStrings(language);
  const isHi = language === "hi";
  const localizedAvailability: Record<
    PublicCatalogueItem["availability"],
    { label: string; variant: "default" | "warning" | "destructive" | "info" }
  > = {
    in_stock: { label: t.catalogue.inStock, variant: "default" },
    low_stock: { label: t.catalogue.lowStock, variant: "warning" },
    out_of_stock: { label: t.catalogue.outOfStock, variant: "destructive" },
    on_request: { label: t.catalogue.onRequest, variant: "info" },
  };
  const [data, setData] = useState<PublicCatalogueData>(initialData);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"table" | "cards">("table");

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (previewOnly) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          search,
          category,
          page: String(page),
          limit: "24",
        });
        const res = await fetch(`/api/public/${encodeURIComponent(slug)}/catalogue?${params}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const json = (await res.json()) as PublicCatalogueData;
          setData(json);
        }
      } catch {
        // Ignore abort errors
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [slug, search, category, page, previewOnly]);

  const showHospitalPurchase =
    isHospital && hospitalVisibleFields.includes("purchasePrice");

  return (
    <section id="catalogue" className="py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header + Freshness Summary */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {t.catalogue.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.catalogue.disclaimer}
            </p>
          </div>
          {data.publication ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-xs">
                <Clock className="h-3.5 w-3.5" style={{ color: primaryColor }} />
                <span>
                  {t.catalogue.lastUpdated}:{" "}
                  <strong className="font-semibold" suppressHydrationWarning>
                    {formatDateTime(data.publication.publishedAt)}
                  </strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <span>
                  {data.total} {isHi ? "दवाइयाँ" : "items"}
                </span>
                {data.publication.inStockCount > 0 && (
                  <span className="border-l border-emerald-200 pl-2">
                    {data.publication.inStockCount} {isHi ? "उपलब्ध" : "in stock"}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <Badge variant="warning">{t.catalogue.notPublishedYet}</Badge>
          )}
        </div>

        {data.isStale && data.publication && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">
                {isHi ? "स्टॉक अपडेट की सूचना" : "Outdated Stock Notice"}
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {isHi
                  ? "यह दवा सूची हाल ही में अपडेट नहीं हुई है। कृपया आने से पहले फोन या WhatsApp पर पुष्टि करें।"
                  : "This medicine list has not been updated recently. Please call or WhatsApp the pharmacy to confirm current counter availability before visiting."}
              </p>
            </div>
          </div>
        )}

        {/* Search, Category & View Toggle */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.catalogue.searchPlaceholder}
              className="pl-9 bg-white"
              aria-label={t.catalogue.searchPlaceholder}
            />
          </div>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2"
            aria-label={t.catalogue.allCategories}
          >
            <option value="all">{t.catalogue.allCategories}</option>
            {data.categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <div className="hidden md:inline-flex shrink-0 items-center rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView("table")}
              className={`inline-flex h-8 items-center gap-1 rounded px-2.5 text-xs font-semibold transition-colors ${
                view === "table"
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              style={view === "table" ? { backgroundColor: primaryColor } : undefined}
              title="List view"
            >
              <LayoutList className="h-3.5 w-3.5" /> {isHi ? "सूची" : "List"}
            </button>
            <button
              type="button"
              onClick={() => setView("cards")}
              className={`inline-flex h-8 items-center gap-1 rounded px-2.5 text-xs font-semibold transition-colors ${
                view === "cards"
                  ? "text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              style={view === "cards" ? { backgroundColor: primaryColor } : undefined}
              title="Card view"
            >
              <LayoutGrid className="h-3.5 w-3.5" /> {isHi ? "कार्ड" : "Cards"}
            </button>
          </div>
        </div>

        {/* Loading / Empty */}
        {loading ? (
          <div className="mt-6 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-800">
              {data.publication ? t.catalogue.noResults : t.catalogue.notPublishedYet}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {data.publication
                ? isHi
                  ? "कृपया खोज साफ़ करें या कोई दूसरी श्रेणी चुनें।"
                  : "Try clearing your search or selecting another category."
                : isHi
                ? "कृपया फोन या WhatsApp से सीधे फार्मेसी से संपर्क करें।"
                : "Please contact the pharmacy directly using the phone or WhatsApp button."}
            </p>
          </div>
        ) : view === "table" ? (
          <>
            {/* Clean Desktop Ledger Table (All Medicine Info) */}
            <div className="mt-6 hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b-2 border-slate-900 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    <tr>
                      <th className="px-4 py-3.5">{isHi ? "दवा / ब्रांड नाम" : "Medicine / Brand"}</th>
                      <th className="px-4 py-3.5">{isHi ? "जेनेरिक / साल्ट" : "Generic / Salt"}</th>
                      <th className="px-4 py-3.5">{isHi ? "कंपनी" : "Manufacturer"}</th>
                      <th className="px-4 py-3.5">{isHi ? "फॉर्म व पैक" : "Form & Pack"}</th>
                      <th className="px-4 py-3.5">{isHi ? "श्रेणी" : "Category"}</th>
                      {showPrices && showHospitalPurchase && (
                        <th className="px-4 py-3.5 text-right">{isHi ? "PTR (खरीद)" : "PTR"}</th>
                      )}
                      {showPrices && (
                        <th className="px-4 py-3.5 text-right">
                          {isHospital ? (isHi ? "PTC / MRP" : "PTC / MRP") : isHi ? "MRP (₹)" : "MRP"}
                        </th>
                      )}
                      {showAvailability && (
                        <th className="px-4 py-3.5 text-right">{isHi ? "स्टॉक" : "Stock"}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.items.map((item, idx) => {
                      const meta =
                        localizedAvailability[item.availability] ||
                        localizedAvailability.on_request;
                      const formPack = [item.dosageForm, item.strength, item.packSize]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <tr
                          key={item._id || `${item.name}-${idx}`}
                          className="transition-colors hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3.5 align-top">
                            <div className="font-bold text-slate-900">{item.name}</div>
                            {item.brandName && item.brandName !== item.name && (
                              <div className="mt-0.5 text-[11px] text-slate-500">
                                {isHi ? "ब्रांड:" : "Brand:"} {item.brandName}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 align-top text-xs text-slate-700">
                            {item.genericName || <span className="text-slate-300">-</span>}
                          </td>
                          <td className="px-4 py-3.5 align-top text-xs text-slate-600">
                            {item.manufacturer || <span className="text-slate-300">-</span>}
                          </td>
                          <td className="px-4 py-3.5 align-top text-xs text-slate-600 whitespace-nowrap">
                            {formPack || <span className="text-slate-300">-</span>}
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <span
                              className="inline-flex rounded px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap"
                              style={{
                                backgroundColor: `${primaryColor}14`,
                                color: primaryColor,
                              }}
                            >
                              {item.category || (isHi ? "सामान्य" : "General")}
                            </span>
                          </td>
                          {showPrices && showHospitalPurchase && (
                            <td className="px-4 py-3.5 align-top text-right tabular-nums text-xs font-semibold text-slate-700 whitespace-nowrap">
                              {item.disclosedPurchasePrice !== null &&
                              item.disclosedPurchasePrice !== undefined
                                ? formatInr(item.disclosedPurchasePrice)
                                : "-"}
                            </td>
                          )}
                          {showPrices && (
                            <td className="px-4 py-3.5 align-top text-right tabular-nums whitespace-nowrap">
                              {item.publicPrice !== null && item.publicPrice !== undefined ? (
                                <div>
                                  <span className="font-bold text-slate-900">
                                    {formatInr(item.publicPrice)}
                                  </span>
                                  {item.priceCategory && (
                                    <span className="ml-1 text-[10px] font-normal text-slate-500">
                                      {item.priceCategory}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">
                                  {isHi ? "काउंटर पर पूछें" : "Ask"}
                                </span>
                              )}
                            </td>
                          )}
                          {showAvailability && (
                            <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                              <Badge variant={meta.variant}>{meta.label}</Badge>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Clean Mobile Stacked Ledger Rows */}
            <div className="mt-5 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:hidden">
              {data.items.map((item, idx) => {
                const meta =
                  localizedAvailability[item.availability] ||
                  localizedAvailability.on_request;
                const formPack = [item.dosageForm, item.strength, item.packSize]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <div
                    key={item._id || `${item.name}-${idx}`}
                    className="space-y-2 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900">{item.name}</div>
                        {item.genericName && (
                          <div className="text-xs text-slate-600">{item.genericName}</div>
                        )}
                      </div>
                      {showAvailability && (
                        <Badge variant={meta.variant} className="shrink-0">
                          {meta.label}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      {item.brandName && item.brandName !== item.name && (
                        <span>
                          {isHi ? "ब्रांड:" : "Brand:"} <strong className="text-slate-700">{item.brandName}</strong>
                        </span>
                      )}
                      {item.manufacturer && (
                        <span>
                          {isHi ? "कंपनी:" : "Mfr:"} <strong className="text-slate-700">{item.manufacturer}</strong>
                        </span>
                      )}
                      {formPack && <span>{formPack}</span>}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span
                        className="rounded px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: `${primaryColor}14`,
                          color: primaryColor,
                        }}
                      >
                        {item.category || (isHi ? "सामान्य" : "General")}
                      </span>
                      {showPrices && (
                        <div className="text-right tabular-nums">
                          {item.publicPrice !== null && item.publicPrice !== undefined ? (
                            <span className="text-sm font-bold text-slate-900">
                              {formatInr(item.publicPrice)}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              {isHi ? "काउंटर पर पूछें" : "Ask at counter"}
                            </span>
                          )}
                          {showHospitalPurchase &&
                            item.disclosedPurchasePrice !== null &&
                            item.disclosedPurchasePrice !== undefined && (
                              <span className="ml-2 text-[11px] text-slate-500">
                                PTR: {formatInr(item.disclosedPurchasePrice)}
                              </span>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Optional Cards Grid View */
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item, idx) => {
              const meta =
                localizedAvailability[item.availability] ||
                localizedAvailability.on_request;
              return (
                <article
                  key={item._id || `${item.name}-${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900">
                        {item.name}
                      </h3>
                      {showAvailability && (
                        <Badge variant={meta.variant} className="shrink-0">
                          {meta.label}
                        </Badge>
                      )}
                    </div>
                    {item.genericName && (
                      <p className="mt-1 text-xs text-slate-600">{item.genericName}</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                      {item.brandName && <span>Brand: {item.brandName}</span>}
                      {item.strength && <span>{item.strength}</span>}
                      {item.dosageForm && <span>{item.dosageForm}</span>}
                      {item.packSize && <span>Pack: {item.packSize}</span>}
                    </div>
                    {item.manufacturer && (
                      <p className="mt-1 text-xs text-slate-400">
                        Mfr: {item.manufacturer}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span
                      className="rounded px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: `${primaryColor}14`,
                        color: primaryColor,
                      }}
                    >
                      {item.category || "General"}
                    </span>
                    {showPrices && (
                      <div className="text-right tabular-nums">
                        {item.publicPrice !== null && item.publicPrice !== undefined ? (
                          <div className="text-sm font-bold text-slate-900">
                            {formatInr(item.publicPrice)}
                            {item.priceCategory && (
                              <span className="ml-1 text-[10px] font-normal text-slate-500">
                                {item.priceCategory}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Ask at counter</span>
                        )}
                        {showHospitalPurchase &&
                          item.disclosedPurchasePrice !== null &&
                          item.disclosedPurchasePrice !== undefined && (
                            <div className="text-[11px] text-slate-500">
                              PTR: {formatInr(item.disclosedPurchasePrice)}
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-xs text-slate-500">
              {isHi
                ? `पेज ${data.page} / ${data.totalPages} (${data.total} दवाइयाँ)`
                : `Page ${data.page} of ${data.totalPages} (${data.total} items)`}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" /> {t.catalogue.prev}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              >
                {t.catalogue.next} <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
