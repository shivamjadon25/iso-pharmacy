import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  PHARMACY_TYPES,
  TENANT_STATUSES,
  type PharmacyType,
  type TenantStatus,
} from "@/lib/constants";

export interface ITenant {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  pharmacyType: PharmacyType;
  status: TenantStatus;
  onboardingStep: number;
  onboardingCompleted: boolean;
  onboardingData?: Record<string, unknown>;
  activePublicationId?: Types.ObjectId | null;
  lastPublishedAt?: Date | null;
  createdBy?: Types.ObjectId | null;
  suspendedReason?: string | null;
  suspendedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema = new Schema<ITenant>(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/,
    },
    pharmacyType: {
      type: String,
      enum: PHARMACY_TYPES,
      required: true,
      default: "retail",
    },
    status: {
      type: String,
      enum: TENANT_STATUSES,
      required: true,
      default: "onboarding",
    },
    onboardingStep: { type: Number, default: 1, min: 1, max: 10 },
    onboardingCompleted: { type: Boolean, default: false },
    onboardingData: { type: Schema.Types.Mixed, default: {} },
    activePublicationId: {
      type: Schema.Types.ObjectId,
      ref: "StockPublication",
      default: null,
    },
    lastPublishedAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    suspendedReason: { type: String, default: null },
    suspendedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

TenantSchema.index({ status: 1, pharmacyType: 1 });
TenantSchema.index({ createdAt: -1 });

export interface IDomain {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  hostname: string;
  type: "subdomain" | "custom";
  status: "pending" | "verified" | "failed" | "disabled";
  isPrimary: boolean;
  verificationToken: string;
  sslStatus: "pending" | "active" | "error";
  verifiedAt?: Date | null;
  lastCheckedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const DomainSchema = new Schema<IDomain>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    hostname: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: { type: String, enum: ["subdomain", "custom"], required: true },
    status: {
      type: String,
      enum: ["pending", "verified", "failed", "disabled"],
      default: "pending",
    },
    isPrimary: { type: Boolean, default: false },
    verificationToken: { type: String, required: true },
    sslStatus: {
      type: String,
      enum: ["pending", "active", "error"],
      default: "pending",
    },
    verifiedAt: { type: Date, default: null },
    lastCheckedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

DomainSchema.index({ tenantId: 1, isPrimary: 1 });
DomainSchema.index({ hostname: 1, status: 1 });

export interface ITenantSettings {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  templateKey: string;
  websiteTitle: string;
  websiteDescription: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  heroImageUrl?: string | null;
  heroHeadline: string;
  heroSubheadline: string;
  aboutContent: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  language: "en" | "hi";
  ownerDisplayName?: string;
  ownerPhotoUrl?: string | null;
  showOwnerSection: boolean;
  shopPhotoUrls: string[];
  showShopGallery: boolean;
  showLicenceSection: boolean;
  showPharmacistSection: boolean;
  showMedicinePrices: boolean;
  showStockAvailability: boolean;
  enabledSections: string[];
  hospitalVisiblePriceFields: string[];
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    ogImageUrl?: string;
  };
  publicationReminderDay: number;
  publicationReminderEnabled: boolean;
  customPrivacyPolicy?: string;
  customTerms?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSettingsSchema = new Schema<ITenantSettings>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      unique: true,
    },
    templateKey: { type: String, required: true, default: "modern-pharmacy" },
    websiteTitle: { type: String, required: true, default: "My Pharmacy" },
    websiteDescription: {
      type: String,
      default: "Trusted pharmacy website with published medicine catalogue.",
    },
    logoUrl: { type: String, default: null },
    faviconUrl: { type: String, default: null },
    heroImageUrl: { type: String, default: null },
    heroHeadline: {
      type: String,
      default: "Quality Medicines & Transparent Information",
    },
    heroSubheadline: {
      type: String,
      default:
        "Browse our latest published medicine catalogue, operating hours, and contact details.",
    },
    aboutContent: {
      type: String,
      default:
        "We are committed to serving our community with accurate pharmacy information, verified contact channels, and regularly published stock updates.",
    },
    primaryColor: { type: String, default: "#047857" },
    secondaryColor: { type: String, default: "#065f46" },
    fontFamily: { type: String, default: "Inter" },
    language: { type: String, enum: ["en", "hi"], default: "en" },
    ownerDisplayName: { type: String, default: "" },
    ownerPhotoUrl: { type: String, default: null },
    showOwnerSection: { type: Boolean, default: true },
    shopPhotoUrls: { type: [String], default: [] },
    showShopGallery: { type: Boolean, default: true },
    showLicenceSection: { type: Boolean, default: true },
    showPharmacistSection: { type: Boolean, default: true },
    showMedicinePrices: { type: Boolean, default: true },
    showStockAvailability: { type: Boolean, default: true },
    enabledSections: {
      type: [String],
      default: [
        "hero",
        "about",
        "catalogue",
        "compliance",
        "pharmacist",
        "hours",
        "location",
        "contact",
      ],
    },
    hospitalVisiblePriceFields: {
      type: [String],
      default: [
        "manufacturer",
        "brandName",
        "genericName",
        "strength",
        "packSize",
        "patientPrice",
        "priceCategory",
      ],
    },
    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      website: { type: String, default: "" },
    },
    seo: {
      metaTitle: { type: String, default: "" },
      metaDescription: { type: String, default: "" },
      ogImageUrl: { type: String, default: "" },
    },
    publicationReminderDay: { type: Number, default: 1, min: 0, max: 6 },
    publicationReminderEnabled: { type: Boolean, default: true },
    customPrivacyPolicy: { type: String, default: "" },
    customTerms: { type: String, default: "" },
  },
  { timestamps: true }
);

export interface IPharmacyDetails {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  pharmacyName: string;
  legalBusinessName: string;
  ownerName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsUrl?: string;
  googleMapsEmbedUrl?: string;
  description?: string;
  operatingHours: {
    day: string;
    open: string;
    close: string;
    closed: boolean;
  }[];
  // Hospital-specific fields
  hospitalName?: string;
  hospitalAddress?: string;
  hospitalRegistrationDetails?: string;
  hospitalDepartment?: string;
  hospitalComplianceFields?: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const DEFAULT_HOURS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
].map((day) => ({
  day,
  open: day === "Sunday" ? "10:00" : "09:00",
  close: day === "Sunday" ? "14:00" : "21:00",
  closed: false,
}));

const PharmacyDetailsSchema = new Schema<IPharmacyDetails>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      unique: true,
    },
    pharmacyName: { type: String, required: true, trim: true },
    legalBusinessName: { type: String, default: "", trim: true },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, default: "", trim: true },
    addressLine1: { type: String, default: "", trim: true },
    addressLine2: { type: String, default: "", trim: true },
    city: { type: String, default: "Agra", trim: true },
    district: { type: String, default: "Agra", trim: true },
    state: { type: String, default: "Uttar Pradesh", trim: true },
    pinCode: { type: String, default: "", trim: true },
    googleMapsUrl: { type: String, default: "" },
    googleMapsEmbedUrl: { type: String, default: "" },
    description: { type: String, default: "" },
    operatingHours: {
      type: [
        {
          day: { type: String, required: true },
          open: { type: String, default: "09:00" },
          close: { type: String, default: "21:00" },
          closed: { type: Boolean, default: false },
        },
      ],
      default: DEFAULT_HOURS,
    },
    hospitalName: { type: String, default: "" },
    hospitalAddress: { type: String, default: "" },
    hospitalRegistrationDetails: { type: String, default: "" },
    hospitalDepartment: { type: String, default: "" },
    hospitalComplianceFields: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const Tenant: Model<ITenant> =
  mongoose.models.Tenant || mongoose.model<ITenant>("Tenant", TenantSchema);

export const Domain: Model<IDomain> =
  mongoose.models.Domain || mongoose.model<IDomain>("Domain", DomainSchema);

export const TenantSettings: Model<ITenantSettings> =
  mongoose.models.TenantSettings ||
  mongoose.model<ITenantSettings>("TenantSettings", TenantSettingsSchema);

export const PharmacyDetails: Model<IPharmacyDetails> =
  mongoose.models.PharmacyDetails ||
  mongoose.model<IPharmacyDetails>("PharmacyDetails", PharmacyDetailsSchema);
