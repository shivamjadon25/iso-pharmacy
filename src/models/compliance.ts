import mongoose, { Schema, type Model, type Types } from "mongoose";
import {
  PHARMACY_TYPES,
  VERIFICATION_STATUSES,
  type PharmacyType,
  type VerificationStatus,
} from "@/lib/constants";

export interface ILicence {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  licenceNumber: string;
  licenceType: string;
  holderName: string;
  issuingAuthority: string;
  issueDate?: Date | null;
  expiryDate?: Date | null;
  documentFileId?: Types.ObjectId | null;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: Types.ObjectId | null;
  verifiedAt?: Date | null;
  isPubliclyVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LicenceSchema = new Schema<ILicence>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    licenceNumber: { type: String, required: true, trim: true },
    licenceType: { type: String, required: true, trim: true, default: "Form 20 / 21 Retail" },
    holderName: { type: String, required: true, trim: true },
    issuingAuthority: {
      type: String,
      default: "Food Safety and Drug Administration, Uttar Pradesh",
      trim: true,
    },
    issueDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null },
    documentFileId: { type: Schema.Types.ObjectId, ref: "UploadedFile", default: null },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "not_submitted",
    },
    verificationNotes: { type: String, default: "" },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    verifiedAt: { type: Date, default: null },
    isPubliclyVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

LicenceSchema.index({ tenantId: 1, licenceNumber: 1 }, { unique: true });
LicenceSchema.index({ verificationStatus: 1, expiryDate: 1 });

export interface IPharmacist {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  fullName: string;
  registrationNumber: string;
  pharmacyCouncil: string;
  photoFileId?: Types.ObjectId | null;
  photoUrl?: string | null;
  certificateFileId?: Types.ObjectId | null;
  publicDisplayConsent: boolean;
  consentRecordedAt?: Date | null;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: Types.ObjectId | null;
  verifiedAt?: Date | null;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PharmacistSchema = new Schema<IPharmacist>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    fullName: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, trim: true },
    pharmacyCouncil: {
      type: String,
      default: "Uttar Pradesh Pharmacy Council",
      trim: true,
    },
    photoFileId: { type: Schema.Types.ObjectId, ref: "UploadedFile", default: null },
    photoUrl: { type: String, default: null },
    certificateFileId: { type: Schema.Types.ObjectId, ref: "UploadedFile", default: null },
    publicDisplayConsent: { type: Boolean, default: false },
    consentRecordedAt: { type: Date, default: null },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "not_submitted",
    },
    verificationNotes: { type: String, default: "" },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    verifiedAt: { type: Date, default: null },
    isPrimary: { type: Boolean, default: true },
  },
  { timestamps: true }
);

PharmacistSchema.index({ tenantId: 1, registrationNumber: 1 }, { unique: true });
PharmacistSchema.index({ tenantId: 1, isPrimary: 1 });

export interface IUploadedFile {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  purpose:
    | "logo"
    | "hero"
    | "favicon"
    | "licence_document"
    | "pharmacist_photo"
    | "pharmacist_certificate"
    | "excel_import"
    | "other";
  originalName: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  checksumSha256: string;
  isPublic: boolean;
  provider: "local" | "r2" | "mongodb";
  data?: Buffer | null;
  isCompressed?: boolean;
  compressedSizeBytes?: number;
  createdAt: Date;
  updatedAt: Date;
}

const UploadedFileSchema = new Schema<IUploadedFile>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    purpose: {
      type: String,
      enum: [
        "logo",
        "hero",
        "favicon",
        "licence_document",
        "pharmacist_photo",
        "pharmacist_certificate",
        "excel_import",
        "other",
      ],
      required: true,
    },
    originalName: { type: String, required: true },
    storageKey: { type: String, required: true, unique: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    checksumSha256: { type: String, required: true },
    isPublic: { type: Boolean, default: false },
    provider: { type: String, enum: ["local", "r2", "mongodb"], default: "mongodb" },
    data: { type: Buffer, default: null, select: false },
    isCompressed: { type: Boolean, default: false },
    compressedSizeBytes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

UploadedFileSchema.index({ tenantId: 1, purpose: 1, createdAt: -1 });

export interface IComplianceRequirement {
  _id: Types.ObjectId;
  key: string;
  title: string;
  description: string;
  appliesTo: PharmacyType[];
  state: string;
  fieldType: "text" | "boolean" | "date" | "document" | "price_fields";
  isRequired: boolean;
  isPublicDisplay: boolean;
  enabled: boolean;
  sourceReference?: string;
  requiresOfficialConfirmation: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ComplianceRequirementSchema = new Schema<IComplianceRequirement>(
  {
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    appliesTo: {
      type: [{ type: String, enum: PHARMACY_TYPES }],
      default: ["retail", "hospital"],
    },
    state: { type: String, default: "Uttar Pradesh" },
    fieldType: {
      type: String,
      enum: ["text", "boolean", "date", "document", "price_fields"],
      default: "text",
    },
    isRequired: { type: Boolean, default: false },
    isPublicDisplay: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
    sourceReference: { type: String, default: "" },
    requiresOfficialConfirmation: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export interface IComplianceCheck {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  requirementKey: string;
  status: VerificationStatus;
  value?: string;
  notes?: string;
  reviewedBy?: Types.ObjectId | null;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ComplianceCheckSchema = new Schema<IComplianceCheck>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    requirementKey: { type: String, required: true },
    status: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "not_submitted",
    },
    value: { type: String, default: "" },
    notes: { type: String, default: "" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

ComplianceCheckSchema.index({ tenantId: 1, requirementKey: 1 }, { unique: true });

export const Licence: Model<ILicence> =
  mongoose.models.Licence || mongoose.model<ILicence>("Licence", LicenceSchema);

export const Pharmacist: Model<IPharmacist> =
  mongoose.models.Pharmacist ||
  mongoose.model<IPharmacist>("Pharmacist", PharmacistSchema);

export const UploadedFile: Model<IUploadedFile> =
  mongoose.models.UploadedFile ||
  mongoose.model<IUploadedFile>("UploadedFile", UploadedFileSchema);

export const ComplianceRequirement: Model<IComplianceRequirement> =
  mongoose.models.ComplianceRequirement ||
  mongoose.model<IComplianceRequirement>(
    "ComplianceRequirement",
    ComplianceRequirementSchema
  );

export const ComplianceCheck: Model<IComplianceCheck> =
  mongoose.models.ComplianceCheck ||
  mongoose.model<IComplianceCheck>("ComplianceCheck", ComplianceCheckSchema);
