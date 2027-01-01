"use client";

import { useEffect, useState } from "react";
import { Search, AlertTriangle, Package, Clock, ChevronLeft, ChevronRight } from "lucide-react";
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

const AVAILABILITY_META: Record<
  PublicCatalogueItem["availability"],
  { label: string; variant: "default" | "warning" | "destructive" | "info" }
> = {
  in_stock: { label: "In Stock (Published)", variant: "default" },
  low_stock: { label: "Low Stock", variant: "warning" },
  out_of_stock: { label: "Out of Stock", variant: "destructive" },
  on_request: { label: "On Request", variant: "info" },
};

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
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t.catalogue.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.catalogue.disclaimer}
            </p>
          </div>
          {data.publication ? (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-sm">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              <span>
                {t.catalogue.lastUpdated}:{" "}
                <strong className="font-semibold" suppressHydrationWarning>
                  {formatDateTime(data.publication.publishedAt)}
                </strong>
              </span>
            </div>
          ) : (
            <Badge variant="warning">{t.catalogue.notPublishedYet}</Badge>
          )}
        </div>

        {data.isStale && data.publication && (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-medium">Outdated Stock Notice</p>
              <p className="text-amber-800">
                This medicine list has not been updated recently. Please call or WhatsApp the pharmacy to confirm current counter availability before visiting.
              </p>
            </div>
          </div>
        )}

        {/* Search & category filters */}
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
              className="pl-9"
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
        </div>

        {/* Catalogue Grid */}
        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-800">
              {data.publication ? t.catalogue.noResults : t.catalogue.notPublishedYet}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {data.publication
                ? "Try clearing your search or selecting another category."
                : "Please contact the pharmacy directly using the phone or WhatsApp button."}
            </p>
          </div>
        ) : (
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
                      <h3 className="text-sm font-semibold text-slate-900">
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
                      <div className="text-right">
                        {item.publicPrice !== null && item.publicPrice !== undefined ? (
                          <div className="text-sm font-semibold text-slate-900">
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
                              Purchase: {formatInr(item.disclosedPurchasePrice)}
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
              Page {data.page} of {data.totalPages} ({data.total} items)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t.catalogue.prev}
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
