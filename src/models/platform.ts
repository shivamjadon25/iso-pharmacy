import mongoose, { Schema, type Model, type Types } from "mongoose";
import { PHARMACY_TYPES, type PharmacyType } from "@/lib/constants";

export interface ITemplate {
  _id: Types.ObjectId;
  key: string;
  name: string;
  category: PharmacyType;
  description: string;
  defaultPrimaryColor: string;
  defaultSecondaryColor: string;
  defaultFontFamily: string;
  previewBadge: string;
  enabled: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, enum: PHARMACY_TYPES, required: true },
    description: { type: String, default: "" },
    defaultPrimaryColor: { type: String, default: "#047857" },
    defaultSecondaryColor: { type: String, default: "#065f46" },
    defaultFontFamily: { type: String, default: "Inter" },
    previewBadge: { type: String, default: "" },
    enabled: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export interface ISubscriptionPlan {
  _id: Types.ObjectId;
  key: string;
  name: string;
  badge?: string;
  isFeatured?: boolean;
  description: string;
  monthlyPriceInr: number;
  annualPriceInr: number;
  medicineLimit: number;
  staffLimit: number;
  customDomainAllowed: boolean;
  allowedTemplateKeys: string[];
  features: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionPlanSchema = new Schema<ISubscriptionPlan>(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    badge: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false },
    description: { type: String, default: "" },
    monthlyPriceInr: { type: Number, required: true, min: 0 },
    annualPriceInr: { type: Number, required: true, min: 0 },
    medicineLimit: { type: Number, required: true, min: 1 },
    staffLimit: { type: Number, required: true, min: 1 },
    customDomainAllowed: { type: Boolean, default: false },
    allowedTemplateKeys: { type: [String], default: [] },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export interface ISubscription {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  planKey: string;
  billingCycle: "monthly" | "annual";
  status: "trialing" | "active" | "past_due" | "grace_period" | "expired" | "suspended" | "cancelled";
  amountInr: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  gracePeriodEndsAt?: Date | null;
  provider: "manual" | "razorpay";
  providerSubscriptionId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    planKey: { type: String, required: true },
    billingCycle: {
      type: String,
      enum: ["monthly", "annual"],
      default: "monthly",
    },
    status: {
      type: String,
      enum: ["trialing", "active", "past_due", "grace_period", "expired", "suspended", "cancelled"],
      default: "trialing",
    },
    amountInr: { type: Number, required: true, min: 0 },
    currentPeriodStart: { type: Date, required: true, default: Date.now },
    currentPeriodEnd: { type: Date, required: true },
    gracePeriodEndsAt: { type: Date, default: null },
    provider: { type: String, enum: ["manual", "razorpay"], default: "manual" },
    providerSubscriptionId: { type: String, default: null },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ tenantId: 1, createdAt: -1 });
SubscriptionSchema.index({ status: 1, currentPeriodEnd: 1 });

export interface IPayment {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  subscriptionId: Types.ObjectId;
  amountInr: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  method: "manual" | "razorpay" | "upi" | "bank_transfer";
  referenceId?: string;
  notes?: string;
  paidAt?: Date | null;
  recordedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },
    amountInr: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    method: {
      type: String,
      enum: ["manual", "razorpay", "upi", "bank_transfer"],
      default: "manual",
    },
    referenceId: { type: String, default: "" },
    notes: { type: String, default: "" },
    paidAt: { type: Date, default: null },
    recordedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

PaymentSchema.index({ tenantId: 1, createdAt: -1 });

export interface IInvoice {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  subscriptionId: Types.ObjectId;
  paymentId?: Types.ObjectId | null;
  invoiceNumber: string;
  amountInr: number;
  taxInr: number;
  totalInr: number;
  status: "draft" | "issued" | "paid" | "void";
  issuedAt: Date;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InvoiceSchema = new Schema<IInvoice>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment", default: null },
    invoiceNumber: { type: String, required: true, unique: true },
    amountInr: { type: Number, required: true },
    taxInr: { type: Number, default: 0 },
    totalInr: { type: Number, required: true },
    status: {
      type: String,
      enum: ["draft", "issued", "paid", "void"],
      default: "issued",
    },
    issuedAt: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

InvoiceSchema.index({ tenantId: 1, issuedAt: -1 });

export interface INotification {
  _id: Types.ObjectId;
  tenantId?: Types.ObjectId | null;
  userId?: Types.ObjectId | null;
  channel: "in_app" | "email" | "whatsapp";
  event: string;
  title: string;
  message: string;
  readAt?: Date | null;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", default: null },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    channel: {
      type: String,
      enum: ["in_app", "email", "whatsapp"],
      default: "in_app",
    },
    event: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    readAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

NotificationSchema.index({ tenantId: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

export interface IAuditLog {
  _id: Types.ObjectId;
  tenantId?: Types.ObjectId | null;
  userId?: Types.ObjectId | null;
  userEmail?: string;
  action: string;
  resource: string;
  resourceId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
  severity: "info" | "warning" | "security";
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", default: null },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    userEmail: { type: String, default: "" },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    resourceId: { type: String, default: null },
    before: { type: Schema.Types.Mixed, default: null },
    after: { type: Schema.Types.Mixed, default: null },
    ipAddress: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    severity: {
      type: String,
      enum: ["info", "warning", "security"],
      default: "info",
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

AuditLogSchema.index({ tenantId: 1, createdAt: -1 });
AuditLogSchema.index({ severity: 1, createdAt: -1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });

export interface ISupportTicket {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  createdBy: Types.ObjectId;
  subject: string;
  message: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved" | "closed";
  adminReply?: string;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 3000 },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed"],
      default: "open",
    },
    adminReply: { type: String, default: "" },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

SupportTicketSchema.index({ tenantId: 1, createdAt: -1 });
SupportTicketSchema.index({ status: 1, priority: 1 });

export const Template: Model<ITemplate> =
  mongoose.models.Template || mongoose.model<ITemplate>("Template", TemplateSchema);

export const SubscriptionPlan: Model<ISubscriptionPlan> =
  mongoose.models.SubscriptionPlan ||
  mongoose.model<ISubscriptionPlan>("SubscriptionPlan", SubscriptionPlanSchema);

export const Subscription: Model<ISubscription> =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>("Subscription", SubscriptionSchema);

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

export const Invoice: Model<IInvoice> =
  mongoose.models.Invoice || mongoose.model<IInvoice>("Invoice", InvoiceSchema);

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);

export interface IOnboardingInquiry {
  _id: Types.ObjectId;
  pharmacyType: PharmacyType;
  pharmacyName: string;
  legalBusinessName?: string;
  ownerName: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  addressLine1?: string;
  city: string;
  district?: string;
  state: string;
  pinCode?: string;
  googleMapsUrl?: string;
  operatingHoursSummary?: string;
  description?: string;
  preferredSubdomain?: string;
  preferredTemplateKey?: string;
  preferredPlanKey?: "basic" | "standard" | "premium";
  preferredBillingCycle?: "monthly" | "annual";
  language?: "en" | "hi";
  // Compliance & registration
  licenceNumber?: string;
  licenceType?: string;
  licenceHolderName?: string;
  issuingAuthority?: string;
  pharmacistName?: string;
  pharmacistRegNumber?: string;
  pharmacistPhotoUrl?: string;
  pharmacistCouncil?: string;
  publicDisplayConsent?: boolean;
  // Hospital extra fields
  hospitalName?: string;
  hospitalDepartment?: string;
  hospitalRegistrationDetails?: string;
  message?: string;
  status: "new" | "contacted" | "onboarded" | "archived";
  adminNotes?: string;
  tenantId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const OnboardingInquirySchema = new Schema<IOnboardingInquiry>(
  {
    pharmacyType: { type: String, enum: PHARMACY_TYPES, required: true, default: "retail" },
    pharmacyName: { type: String, required: true, trim: true, maxlength: 160 },
    legalBusinessName: { type: String, default: "", trim: true, maxlength: 160 },
    ownerName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    whatsappNumber: { type: String, default: "", trim: true, maxlength: 30 },
    addressLine1: { type: String, default: "", trim: true, maxlength: 240 },
    city: { type: String, default: "", trim: true, maxlength: 100 },
    district: { type: String, default: "", trim: true, maxlength: 100 },
    state: { type: String, default: "Uttar Pradesh", trim: true, maxlength: 100 },
    pinCode: { type: String, default: "", trim: true, maxlength: 20 },
    googleMapsUrl: { type: String, default: "", trim: true, maxlength: 500 },
    operatingHoursSummary: { type: String, default: "", trim: true, maxlength: 240 },
    description: { type: String, default: "", trim: true, maxlength: 1500 },
    preferredSubdomain: { type: String, default: "", trim: true, lowercase: true, maxlength: 60 },
    preferredTemplateKey: { type: String, default: "", trim: true, maxlength: 80 },
    preferredPlanKey: { type: String, enum: ["basic", "standard", "premium"], default: "standard" },
    preferredBillingCycle: { type: String, enum: ["monthly", "annual"], default: "monthly" },
    language: { type: String, enum: ["en", "hi"], default: "en" },
    licenceNumber: { type: String, default: "", trim: true, maxlength: 100 },
    licenceType: { type: String, default: "", trim: true, maxlength: 100 },
    licenceHolderName: { type: String, default: "", trim: true, maxlength: 160 },
    issuingAuthority: { type: String, default: "", trim: true, maxlength: 200 },
    pharmacistName: { type: String, default: "", trim: true, maxlength: 160 },
    pharmacistRegNumber: { type: String, default: "", trim: true, maxlength: 100 },
    pharmacistPhotoUrl: { type: String, default: "", trim: true, maxlength: 500 },
    pharmacistCouncil: { type: String, default: "", trim: true, maxlength: 160 },
    publicDisplayConsent: { type: Boolean, default: false },
    hospitalName: { type: String, default: "", trim: true, maxlength: 200 },
    hospitalDepartment: { type: String, default: "", trim: true, maxlength: 160 },
    hospitalRegistrationDetails: { type: String, default: "", trim: true, maxlength: 160 },
    message: { type: String, default: "", maxlength: 1500 },
    status: {
      type: String,
      enum: ["new", "contacted", "onboarded", "archived"],
      default: "new",
    },
    adminNotes: { type: String, default: "", maxlength: 1000 },
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", default: null },
  },
  { timestamps: true }
);

OnboardingInquirySchema.index({ status: 1, createdAt: -1 });

export const SupportTicket: Model<ISupportTicket> =
  mongoose.models.SupportTicket ||
  mongoose.model<ISupportTicket>("SupportTicket", SupportTicketSchema);

export const OnboardingInquiry: Model<IOnboardingInquiry> =
  mongoose.models.OnboardingInquiry ||
  mongoose.model<IOnboardingInquiry>("OnboardingInquiry", OnboardingInquirySchema);

export interface ISiteOffer {
  _id: Types.ObjectId;
  title: string;
  badgeText: string;
  description: string;
  validUntil: string;
  ctaLabel: string;
  ctaHref: string;
  showOnLanding: boolean;
  showOnPricing: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SiteOfferSchema = new Schema<ISiteOffer>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    badgeText: { type: String, default: "Limited Offer", trim: true, maxlength: 40 },
    description: { type: String, default: "", trim: true, maxlength: 300 },
    validUntil: { type: String, default: "", trim: true, maxlength: 60 },
    ctaLabel: { type: String, default: "Claim Offer", trim: true, maxlength: 40 },
    ctaHref: { type: String, default: "/register", trim: true, maxlength: 200 },
    showOnLanding: { type: Boolean, default: true },
    showOnPricing: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteOffer: Model<ISiteOffer> =
  mongoose.models.SiteOffer ||
  mongoose.model<ISiteOffer>("SiteOffer", SiteOfferSchema);
