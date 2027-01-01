"use client";

import type { TemplateDefinition } from "@/lib/constants";
import { Check } from "lucide-react";
import {
  PharmacyWebsite,
  type PublicSitePayload,
} from "@/components/templates/PharmacyWebsite";

export function buildDemoSitePayload(tpl: TemplateDefinition): PublicSitePayload {
  const isHospital = tpl.category === "hospital";
  const name = isHospital
    ? "City Care Hospital Pharmacy"
    : "Sharma Medical Store";

  return {
    tenant: {
      id: "demo",
      name,
      slug: isHospital ? "city-hospital-pharmacy" : "sharma-medical-agra",
      pharmacyType: tpl.category,
      status: "active",
      lastPublishedAt: "2026-12-31T02:00:00.000Z",
    },
    details: {
      pharmacyName: name,
      legalBusinessName: isHospital
        ? "City Care Healthcare Trust"
        : "Sharma Medical Enterprises",
      email: isHospital ? "pharmacy@citycare.demo" : "hello@sharmamedical.demo",
      phone: "+91 98370 12345",
      whatsappNumber: "919837012345",
      addressLine1: isHospital
        ? "MG Road, Institutional Block"
        : "Shop 12, Sanjay Place Market",
      city: "Agra",
      district: "Agra",
      state: "Uttar Pradesh",
      pinCode: "282002",
      googleMapsUrl: "https://maps.google.com",
      description: isHospital
        ? "Central hospital pharmacy with clear medicine availability and contact information."
        : "Trusted neighborhood medical shop serving Agra with published medicine stock.",
      hospitalName: isHospital ? "City Care Multi-Speciality Hospital" : undefined,
      hospitalDepartment: isHospital ? "Central OPD Pharmacy" : undefined,
      operatingHours: [
        { day: "Mon - Sat", open: "08:30", close: "21:30", closed: false },
        { day: "Sunday", open: "10:00", close: "14:00", closed: false },
      ],
    },
    settings: {
      templateKey: tpl.key,
      websiteTitle: name,
      heroHeadline: isHospital
        ? "Institutional Pharmacy You Can Trust"
        : "Your Trusted Neighborhood Pharmacy",
      heroSubheadline: isHospital
        ? "Browse our medicine list, opening timings, and department details."
        : "Check published medicine availability, hours, and WhatsApp contact.",
      primaryColor: tpl.defaultPrimaryColor,
      secondaryColor: tpl.defaultSecondaryColor,
      fontFamily: tpl.defaultFontFamily,
      showLicenceSection: true,
      showPharmacistSection: true,
      showMedicinePrices: true,
      showStockAvailability: true,
      hospitalVisiblePriceFields: ["manufacturer", "brandName", "genericName", "patientPrice"],
    },
    licences: [
      {
        licenceNumber: "UP-AGR-20B-DEMO01",
        licenceType: "Form 20 / 21",
        holderName: isHospital ? "City Care Trust" : "Rajesh Sharma",
        issuingAuthority: "UP FSDA",
        verificationStatus: "verified",
      },
    ],
    pharmacists: [
      {
        fullName: isHospital ? "Dr. Neha Gupta" : "Amit Verma, B.Pharm",
        registrationNumber: "UPPC-DEMO-4521",
        pharmacyCouncil: "UP Pharmacy Council",
        verificationStatus: "verified",
        isPrimary: true,
      },
    ],
    catalogue: {
      publication: {
        id: "demo-pub",
        version: 4,
        publishedAt: "2026-12-31T02:00:00.000Z",
        publishedByName: "Owner",
        itemCount: 3,
        inStockCount: 3,
      },
      categories: ["Fever & Pain", "Allergy", "Hydration"],
      items: [
        { name: "Paracetamol 500mg", genericName: "Paracetamol", brandName: "Calpol", manufacturer: "GSK", strength: "500mg", packSize: "15 Tabs", category: "Fever & Pain", availability: "in_stock", publicPrice: 32 },
        { name: "Cetirizine 10mg", genericName: "Cetirizine HCl", brandName: "Cetzine", manufacturer: "Dr. Reddy's", strength: "10mg", packSize: "10 Tabs", category: "Allergy", availability: "in_stock", publicPrice: 22 },
        { name: "ORS Electrolyte Sachet", genericName: "ORS", brandName: "Electral", manufacturer: "FDC", strength: "21.8g", packSize: "1 Sachet", category: "Hydration", availability: "low_stock", publicPrice: 23 },
      ],
      total: 3,
      page: 1,
      limit: 24,
      totalPages: 1,
      isStale: false,
    },
  };
}

/**
 * Renders the REAL scaled-down live template website right inside the card frame
 * with realistic sample pharmacy data, so users can immediately see how each site looks.
 */
export function LiveTemplateCard({
  template,
  selected = false,
  onClick,
}: {
  template: TemplateDefinition;
  selected?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`group relative min-w-0 w-full overflow-hidden rounded-2xl border-2 bg-white text-left transition-all ${
        selected
          ? "border-[#073431] shadow-lg ring-2 ring-[#073431]/15"
          : "border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {selected && (
        <span className="absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-[#073431] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow">
          <Check className="h-3 w-3" /> Selected
        </span>
      )}

      {/* Real scaled website viewport (absolute positioned so it never affects grid/flow height) */}
      <div className="relative h-[220px] w-full overflow-hidden border-b border-slate-100 bg-white sm:h-[240px]">
        <div
          className="pointer-events-none absolute left-0 top-0 origin-top-left select-none"
          style={{
            width: "1100px",
            transform: "scale(0.32)",
          }}
        >
          <PharmacyWebsite
            previewOnly
            data={buildDemoSitePayload(template)}
          />
        </div>
      </div>

      {/* Clean Card Footer */}
      <div className="flex items-center justify-between gap-2 bg-white px-4 py-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-[#073431]">
            {template.name}
          </div>
          <div className="truncate text-[11px] text-slate-500">
            {template.previewBadge}
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[#eef7f5] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#073431]">
          {template.category}
        </span>
      </div>
    </div>
  );
}
