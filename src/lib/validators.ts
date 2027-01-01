import { z } from "zod";
import {
  AVAILABILITY_STATUSES,
  PHARMACY_TYPES,
  VERIFICATION_STATUSES,
} from "@/lib/constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).toLowerCase(),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Password must contain letters")
    .regex(/[0-9]/, "Password must contain numbers"),
  phone: z.string().trim().max(24).optional(),
  pharmacyType: z.enum(PHARMACY_TYPES).default("retail"),
  pharmacyName: z.string().trim().min(2).max(160),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1).max(128),
  totpCode: z.string().trim().optional(),
});

export const medicineSchema = z.object({
  name: z.string().trim().min(1).max(200),
  brandName: z.string().trim().max(160).optional().default(""),
  genericName: z.string().trim().max(200).optional().default(""),
  manufacturer: z.string().trim().max(160).optional().default(""),
  strength: z.string().trim().max(80).optional().default(""),
  dosageForm: z.string().trim().max(80).optional().default("Tablet"),
  packSize: z.string().trim().max(80).optional().default(""),
  category: z.string().trim().max(80).optional().default("General"),
  sku: z.string().trim().min(1).max(64).toUpperCase(),
  batchNumber: z.string().trim().max(80).optional().default(""),
  expiryDate: z.string().nullable().optional(),
  internalPurchasePrice: z.number().min(0).nullable().optional(),
  supplierName: z.string().trim().max(160).optional().default(""),
  internalNotes: z.string().max(1000).optional().default(""),
  publicPrice: z.number().min(0).nullable().optional(),
  priceCategory: z.string().trim().max(80).optional().default("Standard MRP"),
  publishable: z.boolean().optional().default(true),
  quantity: z.number().int().min(0).optional(),
  reorderLevel: z.number().int().min(0).optional(),
});

export const medicineUpdateSchema = medicineSchema.partial().omit({ sku: true }).extend({
  sku: z.string().trim().min(1).max(64).toUpperCase().optional(),
  archived: z.boolean().optional(),
});

export const stockUpdateSchema = z.object({
  quantity: z.number().int().min(0),
  reorderLevel: z.number().int().min(0).optional(),
  availabilityOverride: z.enum(AVAILABILITY_STATUSES).optional(),
  batchNumber: z.string().trim().max(80).optional(),
  expiryDate: z.string().nullable().optional(),
  rackLocation: z.string().trim().max(80).optional(),
  movementType: z
    .enum(["adjustment", "restock", "sale_out", "return", "import", "initial"])
    .optional(),
  reason: z.string().trim().max(300).optional(),
});

export const publishSchema = z.object({
  notes: z.string().trim().max(500).optional().default(""),
});

export const licenceSchema = z.object({
  licenceNumber: z.string().trim().min(2).max(100),
  licenceType: z.string().trim().min(2).max(100),
  holderName: z.string().trim().min(2).max(160),
  issuingAuthority: z.string().trim().max(200).optional(),
  issueDate: z.string().nullable().optional(),
  expiryDate: z.string().nullable().optional(),
  documentFileId: z.string().nullable().optional(),
  isPubliclyVisible: z.boolean().optional().default(true),
});

export const pharmacistSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  registrationNumber: z.string().trim().min(2).max(100),
  pharmacyCouncil: z.string().trim().max(160).optional(),
  photoFileId: z.string().nullable().optional(),
  certificateFileId: z.string().nullable().optional(),
  publicDisplayConsent: z.boolean().default(false),
  isPrimary: z.boolean().optional().default(true),
});

export const brandingSettingsSchema = z.object({
  templateKey: z.string().trim().min(2).max(80).optional(),
  websiteTitle: z.string().trim().min(2).max(120).optional(),
  websiteDescription: z.string().trim().max(300).optional(),
  logoUrl: z.string().max(500).nullable().optional(),
  faviconUrl: z.string().max(500).nullable().optional(),
  heroImageUrl: z.string().max(500).nullable().optional(),
  heroHeadline: z.string().trim().max(160).optional(),
  heroSubheadline: z.string().trim().max(400).optional(),
  aboutContent: z.string().trim().max(3000).optional(),
  primaryColor: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional(),
  secondaryColor: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional(),
  fontFamily: z.string().trim().max(60).optional(),
  language: z.enum(["en", "hi"]).optional(),
  ownerDisplayName: z.string().trim().max(120).optional(),
  ownerPhotoUrl: z.string().max(500).nullable().optional(),
  showOwnerSection: z.boolean().optional(),
  shopPhotoUrls: z.array(z.string().max(500)).max(6).optional(),
  showShopGallery: z.boolean().optional(),
  showLicenceSection: z.boolean().optional(),
  showPharmacistSection: z.boolean().optional(),
  showMedicinePrices: z.boolean().optional(),
  showStockAvailability: z.boolean().optional(),
  enabledSections: z.array(z.string()).optional(),
  hospitalVisiblePriceFields: z.array(z.string()).optional(),
  socialLinks: z
    .object({
      facebook: z.string().max(300).optional(),
      instagram: z.string().max(300).optional(),
      twitter: z.string().max(300).optional(),
      linkedin: z.string().max(300).optional(),
      website: z.string().max(300).optional(),
    })
    .optional(),
  seo: z
    .object({
      metaTitle: z.string().max(120).optional(),
      metaDescription: z.string().max(300).optional(),
      ogImageUrl: z.string().max(500).optional(),
    })
    .optional(),
  publicationReminderDay: z.number().int().min(0).max(6).optional(),
  publicationReminderEnabled: z.boolean().optional(),
});

export const onboardingStepSchema = z.object({
  step: z.number().int().min(1).max(7),
  completed: z.boolean().optional(),
  pharmacyType: z.enum(PHARMACY_TYPES).optional(),
  slug: z.string().trim().toLowerCase().min(2).max(48).optional(),
  details: z.record(z.unknown()).optional(),
  licence: licenceSchema.partial().optional(),
  pharmacist: pharmacistSchema.partial().optional(),
  settings: brandingSettingsSchema.optional(),
});

export const staffInviteSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(10).max(128),
  role: z.enum(["pharmacy_manager", "pharmacy_staff"]),
  customPermissions: z.array(z.string()).optional().default([]),
  deniedPermissions: z.array(z.string()).optional().default([]),
});

export const domainCreateSchema = z.object({
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/,
      "Enter a valid domain name (e.g., mypharmacy.in)"
    ),
});

export const verificationDecisionSchema = z.object({
  resourceType: z.enum(["licence", "pharmacist", "complianceCheck"]),
  resourceId: z.string().min(1),
  status: z.enum(VERIFICATION_STATUSES),
  notes: z.string().trim().max(500).optional().default(""),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(5).max(3000),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
});
