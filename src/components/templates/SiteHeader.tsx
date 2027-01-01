"use client";

import { useState } from "react";
import { Phone, MessageCircle, Menu, X } from "lucide-react";
import { getSiteStrings, type SiteLanguage } from "@/lib/i18n/site-strings";

export function SiteHeader({
  name,
  subtitle,
  logoUrl,
  primary,
  phone,
  whatsapp,
  layout,
  isDarkHeader,
  isSharp,
  language = "en",
  hasGallery = false,
}: {
  name: string;
  subtitle: string;
  logoUrl?: string | null;
  primary: string;
  phone: string;
  whatsapp: string;
  layout: string;
  isDarkHeader: boolean;
  isSharp: boolean;
  language?: SiteLanguage;
  hasGallery?: boolean;
}) {
  const t = getSiteStrings(language);
  const NAV_ITEMS = [
    { id: "catalogue", label: t.nav.catalogue },
    { id: "about", label: t.nav.about },
    ...(hasGallery ? [{ id: "gallery", label: t.nav.gallery }] : []),
    { id: "compliance", label: t.nav.licences },
    { id: "contact", label: t.nav.contact },
  ];
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const btnRadius = isSharp ? "rounded-none" : "rounded-full";
  const ctaBg =
    layout === "mediheal-emerald"
      ? "#d9f15a"
      : layout === "curex-editorial"
      ? "#f4dec0"
      : primary;
  const ctaColor =
    layout === "mediheal-emerald" || layout === "curex-editorial"
      ? "#143025"
      : "#ffffff";

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    e.preventDefault();
    setActiveId(id);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // Remove sticky focus ring after pointer click
    (e.currentTarget as HTMLAnchorElement).blur();
  }

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
        layout === "curex-editorial"
          ? "border-white/10 text-white"
          : isDarkHeader
          ? "border-slate-800 bg-slate-950/95 text-white"
          : layout === "swiss-minimal"
          ? "border-slate-900 bg-white/95 text-slate-900"
          : "border-slate-200/80 bg-white/95 text-slate-900"
      }`}
      style={
        layout === "curex-editorial" ? { backgroundColor: primary } : undefined
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveId("");
            window.scrollTo({ top: 0, behavior: "smooth" });
            (e.currentTarget as HTMLAnchorElement).blur();
          }}
          className="flex min-w-0 items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-lg"
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${name} logo`}
              className={`h-9 w-9 sm:h-10 sm:w-10 object-cover border ${
                isSharp ? "rounded-none" : "rounded-xl"
              } ${isDarkHeader ? "border-white/20" : "border-slate-200"}`}
            />
          ) : (
            <div
              className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center font-bold text-base ${
                isSharp ? "rounded-none" : "rounded-xl"
              }`}
              style={{
                backgroundColor:
                  layout === "curex-editorial"
                    ? "#f4dec0"
                    : isDarkHeader
                    ? "#38bdf8"
                    : primary,
                color:
                  layout === "curex-editorial" || isDarkHeader
                    ? "#0f172a"
                    : "#ffffff",
              }}
            >
              {name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div
              className={`truncate text-sm sm:text-base font-bold leading-tight ${
                isDarkHeader ? "text-white" : "text-slate-900"
              }`}
            >
              {name}
            </div>
            <div
              className={`truncate text-[11px] leading-tight ${
                isDarkHeader ? "text-white/70" : "text-slate-500"
              }`}
            >
              {subtitle}
            </div>
          </div>
        </a>

        {/* Desktop Nav: clearly visible active pill when clicked, no stuck browser focus ring */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`relative rounded-full px-4 py-1.5 text-sm outline-none transition-all select-none focus-visible:ring-2 ${
                  isActive
                    ? isDarkHeader
                      ? "bg-white/20 font-semibold text-white shadow-xs"
                      : "font-semibold text-white shadow-xs"
                    : isDarkHeader
                    ? "font-medium text-white/75 hover:bg-white/10 hover:text-white"
                    : "font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`}
                style={isActive && !isDarkHeader ? { backgroundColor: primary } : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {phone && (
            <a
              href={`tel:${phone}`}
              className={`inline-flex h-9 items-center gap-1.5 border px-3 text-xs font-medium outline-none transition-colors ${btnRadius} ${
                isDarkHeader
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.nav.call}</span>
            </a>
          )}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-9 items-center gap-1.5 px-3.5 text-xs font-semibold shadow-sm outline-none transition-opacity hover:opacity-90 ${btnRadius}`}
              style={{ backgroundColor: ctaBg, color: ctaColor }}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.nav.whatsapp}</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`inline-flex h-9 w-9 items-center justify-center border md:hidden ${btnRadius} ${
              isDarkHeader
                ? "border-white/25 text-white hover:bg-white/10"
                : "border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div
          className={`border-t px-4 py-3 md:hidden ${
            isDarkHeader
              ? "border-white/10 bg-slate-950/95"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`rounded-lg px-3 py-2.5 text-sm outline-none transition-colors ${
                    isActive
                      ? isDarkHeader
                        ? "bg-white/20 font-semibold text-white"
                        : "font-semibold text-white"
                      : isDarkHeader
                      ? "font-medium text-white/90 hover:bg-white/10"
                      : "font-medium text-slate-700 hover:bg-slate-100"
                  }`}
                  style={isActive && !isDarkHeader ? { backgroundColor: primary } : undefined}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
