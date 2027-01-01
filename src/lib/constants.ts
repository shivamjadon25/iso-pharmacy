export const PHARMACY_TYPES = ["retail", "hospital"] as const;
export type PharmacyType = (typeof PHARMACY_TYPES)[number];

export const SYSTEM_ROLES = [
  "super_admin",
  "pharmacy_owner",
  "pharmacy_manager",
  "pharmacy_staff",
] as const;
export type SystemRole = (typeof SYSTEM_ROLES)[number];

export const TENANT_STATUSES = [
  "draft",
  "onboarding",
  "active",
  "suspended",
  "archived",
] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];

export const VERIFICATION_STATUSES = [
  "not_submitted",
  "pending_review",
  "verified",
  "rejected",
  "expired",
  "reverification_required",
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const AVAILABILITY_STATUSES = [
  "in_stock",
  "low_stock",
  "out_of_stock",
  "on_request",
] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const PERMISSIONS = [
  // Tenant & settings
  "tenant:view",
  "tenant:update",
  "branding:manage",
  "template:manage",
  "domain:manage",
  // Compliance
  "licence:view",
  "licence:manage",
  "pharmacist:view",
  "pharmacist:manage",
  // Medicines & Internal Stock
  "medicines:view",
  "medicines:create",
  "medicines:edit",
  "medicines:delete",
  "medicines:import",
  "medicines:export",
  "stock:view",
  "stock:update",
  "stock:history",
  // Public Stock Publication
  "publication:preview",
  "publication:publish",
  "publication:history",
  "publication:rollback",
  // Staff & Billing & Analytics & Support
  "staff:view",
  "staff:manage",
  "billing:view",
  "billing:manage",
  "analytics:view",
  "support:create",
  "support:view",
  "qr:download",
  "files:upload",
  "files:view",
  "audit:view",
] as const;
export type PermissionKey = (typeof PERMISSIONS)[number];

export const ADMIN_GRANTABLE_OWNER_FEATURES = [
  {
    key: "branding",
    label: "Website & Branding Customization",
    description: "Allow owner to change template, colors, hero text, and about content.",
    permissions: ["branding:manage", "template:manage"] as PermissionKey[],
  },
  {
    key: "domains",
    label: "Custom Domain Management",
    description: "Allow owner to add or remove custom domains.",
    permissions: ["domain:manage"] as PermissionKey[],
  },
  {
    key: "compliance",
    label: "Edit Licence & Pharmacist Details",
    description: "Allow owner to add or modify drug licence and pharmacist records.",
    permissions: ["licence:manage", "pharmacist:manage", "files:upload", "files:view"] as PermissionKey[],
  },
  {
    key: "staff",
    label: "Staff & Permissions Management",
    description: "Allow owner to view, invite, and revoke staff accounts.",
    permissions: ["staff:view", "staff:manage"] as PermissionKey[],
  },
  {
    key: "onboarding",
    label: "Edit Pharmacy Details / Onboarding",
    description: "Allow owner to update pharmacy profile and resume the setup wizard.",
    permissions: ["tenant:update"] as PermissionKey[],
  },
  {
    key: "billing",
    label: "Billing & Subscription Access",
    description: "Allow owner to view plan details, invoices, and billing settings.",
    permissions: ["billing:view", "billing:manage"] as PermissionKey[],
  },
] as const;

export const DEFAULT_ROLE_PERMISSIONS: Record<
  Exclude<SystemRole, "super_admin">,
  PermissionKey[]
> = {
  // Owners can manage medicines, internal stock, public stock publishing, QR download, and support by default.
  // All website customization, branding, domains, staff, compliance editing, and billing are Super Admin controlled
  // and must be explicitly granted per tenant by the Super Admin.
  pharmacy_owner: [
    "tenant:view",
    "licence:view",
    "pharmacist:view",
    "medicines:view",
    "medicines:create",
    "medicines:edit",
    "medicines:delete",
    "medicines:import",
    "medicines:export",
    "stock:view",
    "stock:update",
    "stock:history",
    "publication:preview",
    "publication:publish",
    "publication:history",
    "publication:rollback",
    "support:create",
    "support:view",
    "qr:download",
  ],
  pharmacy_manager: [
    "tenant:view",
    "licence:view",
    "pharmacist:view",
    "medicines:view",
    "medicines:create",
    "medicines:edit",
    "medicines:delete",
    "medicines:import",
    "medicines:export",
    "stock:view",
    "stock:update",
    "stock:history",
    "publication:preview",
    "publication:history",
    "support:create",
    "support:view",
    "qr:download",
  ],
  pharmacy_staff: [
    "tenant:view",
    "medicines:view",
    "medicines:create",
    "medicines:edit",
    "medicines:import",
    "stock:view",
    "stock:update",
    "stock:history",
    "support:create",
  ],
};

export interface TemplateDefinition {
  key: string;
  name: string;
  category: PharmacyType;
  description: string;
  defaultPrimaryColor: string;
  defaultSecondaryColor: string;
  defaultFontFamily: string;
  previewBadge: string;
  layoutStyle:
    | "mediheal-emerald"
    | "curex-editorial"
    | "healkart-bento"
    | "split-emerald"
    | "quick-local"
    | "swiss-minimal"
    | "clinical-blue"
    | "dark-institutional"
    | "airy-sky"
    | "indigo-sharp"
    | "cyan-wing"
    | "apex-medcenter";
}

export const BUILT_IN_TEMPLATES: TemplateDefinition[] = [
  {
    key: "mediheal-emerald",
    name: "MediHeal Emerald",
    category: "retail",
    description:
      "Deep emerald hero with lime pill CTA, subtle watermark text, floating stock card, and category strip.",
    defaultPrimaryColor: "#216a52",
    defaultSecondaryColor: "#144b39",
    defaultFontFamily: "Inter",
    previewBadge: "Featured • Emerald",
    layoutStyle: "mediheal-emerald",
  },
  {
    key: "curex-editorial",
    name: "Curex Editorial",
    category: "retail",
    description:
      "Boutique pine-forest canvas with serif headline, warm cream CTA, floating card, and watermark type.",
    defaultPrimaryColor: "#2a4d45",
    defaultSecondaryColor: "#1d3832",
    defaultFontFamily: "Georgia",
    previewBadge: "Editorial Serif",
    layoutStyle: "curex-editorial",
  },
  {
    key: "healkart-bento",
    name: "HealKart Bento",
    category: "retail",
    description:
      "Electric royal-blue hero, mint CTA, pastel bento category strip, manufacturer row, and FAQ accordion.",
    defaultPrimaryColor: "#0b5ec9",
    defaultSecondaryColor: "#09489c",
    defaultFontFamily: "Inter",
    previewBadge: "Vibrant Bento",
    layoutStyle: "healkart-bento",
  },
  {
    key: "modern-pharmacy",
    name: "Emerald Clinic",
    category: "retail",
    description:
      "Clean white and emerald split-hero layout built for high trust and effortless browsing.",
    defaultPrimaryColor: "#047857",
    defaultSecondaryColor: "#065f46",
    defaultFontFamily: "Inter",
    previewBadge: "Split Hero",
    layoutStyle: "split-emerald",
  },
  {
    key: "local-pharmacy",
    name: "Neighborhood Care",
    category: "retail",
    description:
      "Mobile-first layout spotlighting instant phone, WhatsApp, hours, and directions cards.",
    defaultPrimaryColor: "#0d9488",
    defaultSecondaryColor: "#0f766e",
    defaultFontFamily: "Inter",
    previewBadge: "Quick Contact",
    layoutStyle: "quick-local",
  },
  {
    key: "minimal-rx",
    name: "Swiss Minimal Rx",
    category: "retail",
    description:
      "Ultra-clean monochrome grid with crisp hairline borders and bold Swiss typography.",
    defaultPrimaryColor: "#18181b",
    defaultSecondaryColor: "#3f3f46",
    defaultFontFamily: "Inter",
    previewBadge: "Minimal Grid",
    layoutStyle: "swiss-minimal",
  },
  {
    key: "apex-medcenter",
    name: "Apex MedCenter",
    category: "hospital",
    description:
      "Modern hospital storefront with deep teal hero, pastel department bento strip, and FAQ section.",
    defaultPrimaryColor: "#0f766e",
    defaultSecondaryColor: "#115e59",
    defaultFontFamily: "Inter",
    previewBadge: "Featured • Hospital",
    layoutStyle: "apex-medcenter",
  },
  {
    key: "hospital-professional",
    name: "Clinical Blue",
    category: "hospital",
    description:
      "Crisp white and royal blue institutional design with structured compliance callouts.",
    defaultPrimaryColor: "#1d4ed8",
    defaultSecondaryColor: "#1e3a8a",
    defaultFontFamily: "Inter",
    previewBadge: "Institutional",
    layoutStyle: "clinical-blue",
  },
  {
    key: "institutional-healthcare",
    name: "Metro Health",
    category: "hospital",
    description:
      "Dark slate command header with structured info bar designed for multi-speciality hospitals.",
    defaultPrimaryColor: "#0f172a",
    defaultSecondaryColor: "#0369a1",
    defaultFontFamily: "Inter",
    previewBadge: "Dark Header",
    layoutStyle: "dark-institutional",
  },
  {
    key: "modern-hospital-store",
    name: "Sky Diagnostics",
    category: "hospital",
    description:
      "Airy light-sky hero focused on putting the published medicine catalogue front and center.",
    defaultPrimaryColor: "#0284c7",
    defaultSecondaryColor: "#0c4a6e",
    defaultFontFamily: "Inter",
    previewBadge: "Catalogue First",
    layoutStyle: "airy-sky",
  },
  {
    key: "surgical-trust",
    name: "MedCore Indigo",
    category: "hospital",
    description:
      "Sharp, high-contrast indigo interface with left-accented institutional department cards.",
    defaultPrimaryColor: "#3730a3",
    defaultSecondaryColor: "#1e1b4b",
    defaultFontFamily: "Inter",
    previewBadge: "High Contrast",
    layoutStyle: "indigo-sharp",
  },
  {
    key: "care-wing-pharmacy",
    name: "Horizon Cyan",
    category: "hospital",
    description:
      "Contemporary soft-cyan clinical design with elevated pill navigation and clean cards.",
    defaultPrimaryColor: "#0e7490",
    defaultSecondaryColor: "#155e75",
    defaultFontFamily: "Inter",
    previewBadge: "Modern Soft",
    layoutStyle: "cyan-wing",
  },
  {
    key: "ayurveda-sage",
    name: "Botanical Sage",
    category: "retail",
    description:
      "Warm organic sage and cream editorial storefront crafted for trusted family pharmacies.",
    defaultPrimaryColor: "#3f6212",
    defaultSecondaryColor: "#2b440c",
    defaultFontFamily: "Georgia",
    previewBadge: "Warm Botanical",
    layoutStyle: "curex-editorial",
  },
  {
    key: "sunset-wellness",
    name: "Coral Wellness",
    category: "retail",
    description:
      "Approachable terracotta-coral retail layout designed for high clarity and local trust.",
    defaultPrimaryColor: "#c2410c",
    defaultSecondaryColor: "#9a3412",
    defaultFontFamily: "Inter",
    previewBadge: "Warm Retail",
    layoutStyle: "healkart-bento",
  },
  {
    key: "crimson-express",
    name: "UrgentCare Crimson",
    category: "retail",
    description:
      "High-visibility crimson header for 24x7 medical stores focused on quick phone and directions.",
    defaultPrimaryColor: "#991b1b",
    defaultSecondaryColor: "#7f1d1d",
    defaultFontFamily: "Inter",
    previewBadge: "24×7 Express",
    layoutStyle: "quick-local",
  },
  {
    key: "slate-apothecary",
    name: "Modern Apothecary",
    category: "retail",
    description:
      "Boutique charcoal-slate aesthetic with generous whitespace and sharp hairline dividers.",
    defaultPrimaryColor: "#334155",
    defaultSecondaryColor: "#1e293b",
    defaultFontFamily: "Georgia",
    previewBadge: "Boutique Slate",
    layoutStyle: "swiss-minimal",
  },
  {
    key: "plum-family",
    name: "Lavender Family",
    category: "retail",
    description:
      "Calm violet-plum pharmacy template suited for maternal, baby, and everyday family care.",
    defaultPrimaryColor: "#6d28d9",
    defaultSecondaryColor: "#4c1d95",
    defaultFontFamily: "Inter",
    previewBadge: "Family Care",
    layoutStyle: "split-emerald",
  },
  {
    key: "cobalt-trauma",
    name: "Apex Trauma Cobalt",
    category: "hospital",
    description:
      "Authoritative cobalt-blue institutional layout built for high-volume trauma & IPD centres.",
    defaultPrimaryColor: "#1e40af",
    defaultSecondaryColor: "#172554",
    defaultFontFamily: "Inter",
    previewBadge: "Trauma & IPD",
    layoutStyle: "clinical-blue",
  },
  {
    key: "forest-research",
    name: "MedResearch Forest",
    category: "hospital",
    description:
      "Deep pine-teal academic medical college pharmacy layout with structured disclosure tables.",
    defaultPrimaryColor: "#115e59",
    defaultSecondaryColor: "#134e4a",
    defaultFontFamily: "Inter",
    previewBadge: "Medical College",
    layoutStyle: "apex-medcenter",
  },
  {
    key: "charcoal-surg",
    name: "MetroSurg Charcoal",
    category: "hospital",
    description:
      "Crisp obsidian and steel-blue hospital dispensary theme with strong contrast and clear PTR/PTC.",
    defaultPrimaryColor: "#1f2937",
    defaultSecondaryColor: "#030712",
    defaultFontFamily: "Inter",
    previewBadge: "Surgical Centre",
    layoutStyle: "dark-institutional",
  },
];

export const COLOR_PRESETS = [
  { name: "Emerald", primary: "#047857", secondary: "#065f46" },
  { name: "Clinical Blue", primary: "#1d4ed8", secondary: "#1e3a8a" },
  { name: "Deep Navy", primary: "#0f294a", secondary: "#2563eb" },
  { name: "Teal Care", primary: "#0d9488", secondary: "#115e59" },
  { name: "Minimal Zinc", primary: "#18181b", secondary: "#3f3f46" },
  { name: "Forest Sage", primary: "#3f6212", secondary: "#365314" },
  { name: "Indigo Trust", primary: "#3730a3", secondary: "#1e1b4b" },
  { name: "Horizon Cyan", primary: "#0e7490", secondary: "#155e75" },
] as const;

export const DEFAULT_PLAN_DEFINITIONS = [
  {
    key: "basic",
    name: "Basic",
    badge: "",
    isFeatured: false,
    description: "Everything a regular medical shop needs to get online cleanly.",
    monthlyPriceInr: 149,
    annualPriceInr: 1499,
    medicineLimit: 1000,
    staffLimit: 2,
    customDomainAllowed: false,
    allowedTemplateKeys: ["mediheal-emerald", "modern-pharmacy", "local-pharmacy", "hospital-professional"],
    features: [
      "Your own pharmacy website in English or Hindi",
      "Show your shop photo, owner photo, phone & Google Map",
      "Display your drug licence & pharmacist details clearly",
      "Easy medicine list (customers see only what you publish)",
      "Printable QR code poster for your shop counter",
      "One-tap Call & WhatsApp buttons for customers",
      "Works smoothly on mobile phones & computers",
      "Up to 1,000 medicines & 2 staff logins",
    ],
  },
  {
    key: "standard",
    name: "Standard",
    badge: "Most Picked",
    isFeatured: true,
    description: "Best for busy medical stores that want more designs & Excel tools.",
    monthlyPriceInr: 249,
    annualPriceInr: 2499,
    medicineLimit: 5000,
    staffLimit: 5,
    customDomainAllowed: true,
    allowedTemplateKeys: BUILT_IN_TEMPLATES.map((t) => t.key),
    features: [
      "Everything in Basic plan",
      "Choose from all 20 modern website designs",
      "Use your own website name (like mypharmacy.in)",
      "Upload & download your medicine list using Excel",
      "Restore an older medicine list anytime with 1 click",
      "Weekly reminder to keep your stock list updated",
      "Up to 5,000 medicines & 5 staff logins",
      "Priority setup & WhatsApp support",
    ],
  },
  {
    key: "premium",
    name: "Hospital Pharmacy",
    badge: "Hospital Premise",
    isFeatured: false,
    description: "Built for hospital premise & in-patient pharmacies with price tables.",
    monthlyPriceInr: 499,
    annualPriceInr: 4999,
    medicineLimit: 25000,
    staffLimit: 20,
    customDomainAllowed: true,
    allowedTemplateKeys: BUILT_IN_TEMPLATES.map((t) => t.key),
    features: [
      "Everything in Standard plan",
      "Special hospital & clinic-style website designs",
      "Show medicine company, brand & salt name clearly",
      "Show hospital buying rate (PTR) & patient price (PTC) table",
      "Display hospital name, registration & department info",
      "Separate staff logins with limited access",
      "Up to 25,000 medicines & 20 staff logins",
      "Dedicated personal setup & ongoing support",
    ],
  },
] as const;

export const HOSPITAL_PRICE_FIELD_OPTIONS = [
  { key: "manufacturer", label: "Manufacturer" },
  { key: "brandName", label: "Brand Name" },
  { key: "genericName", label: "Generic Name" },
  { key: "strength", label: "Strength" },
  { key: "packSize", label: "Pack Size" },
  { key: "purchasePrice", label: "Purchase Price (Restricted)" },
  { key: "patientPrice", label: "Patient Price / MRP" },
  { key: "priceCategory", label: "Applicable Price Category" },
] as const;

export const MANDATORY_DISCLAIMER =
  "Information displayed on this website reflects the pharmacy's last formally published stock snapshot and does not guarantee live counter availability. No diagnosis, dosage advice, or medical recommendations are provided here. Platform verification status is not government approval or certification.";

export const RESERVED_SUBDOMAINS = new Set([
  "www",
  "app",
  "api",
  "admin",
  "dashboard",
  "mail",
  "smtp",
  "ftp",
  "cdn",
  "static",
  "assets",
  "auth",
  "login",
  "signup",
  "register",
  "onboarding",
  "support",
  "billing",
  "docs",
  "status",
]);
