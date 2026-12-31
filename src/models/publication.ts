import mongoose, { Schema, type Model, type Types } from "mongoose";
import { AVAILABILITY_STATUSES, type AvailabilityStatus } from "@/lib/constants";

/**
 * Immutable public stock publication snapshot.
 * Public pharmacy websites read EXCLUSIVELY from StockPublication and StockPublicationItem,
 * never directly from Medicine or InternalStockRecord.
 */
export interface IStockPublication {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  version: number;
  status: "active" | "superseded" | "rolled_back_source";
  publishedBy: Types.ObjectId;
  publishedByName: string;
  publishedAt: Date;
  itemCount: number;
  inStockCount: number;
  notes?: string;
  sourcePublicationId?: Types.ObjectId | null;
  categories: string[];
  createdAt: Date;
}

const StockPublicationSchema = new Schema<IStockPublication>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    version: { type: Number, required: true },
    status: {
      type: String,
      enum: ["active", "superseded", "rolled_back_source"],
      default: "active",
    },
    publishedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    publishedByName: { type: String, required: true },
    publishedAt: { type: Date, required: true, default: Date.now },
    itemCount: { type: Number, required: true, default: 0 },
    inStockCount: { type: Number, required: true, default: 0 },
    notes: { type: String, default: "", maxlength: 500 },
    sourcePublicationId: {
      type: Schema.Types.ObjectId,
      ref: "StockPublication",
      default: null,
    },
    categories: { type: [String], default: [] },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

StockPublicationSchema.index({ tenantId: 1, version: -1 }, { unique: true });
StockPublicationSchema.index({ tenantId: 1, status: 1, publishedAt: -1 });

export interface IStockPublicationItem {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  publicationId: Types.ObjectId;
  medicineId: Types.ObjectId;
  // Strictly sanitized public fields: NO internal notes, NO supplier, NO purchasePrice unless explicitly enabled for hospital
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: string;
  availability: AvailabilityStatus;
  publicPrice?: number | null;
  priceCategory?: string;
  // Hospital-only optional disclosure price (only populated when tenant config allows)
  disclosedPurchasePrice?: number | null;
  createdAt: Date;
}

const StockPublicationItemSchema = new Schema<IStockPublicationItem>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    publicationId: {
      type: Schema.Types.ObjectId,
      ref: "StockPublication",
      required: true,
    },
    medicineId: {
      type: Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },
    name: { type: String, required: true },
    brandName: { type: String, default: "" },
    genericName: { type: String, default: "" },
    manufacturer: { type: String, default: "" },
    strength: { type: String, default: "" },
    dosageForm: { type: String, default: "" },
    packSize: { type: String, default: "" },
    category: { type: String, default: "General" },
    availability: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      required: true,
    },
    publicPrice: { type: Number, default: null },
    priceCategory: { type: String, default: "" },
    disclosedPurchasePrice: { type: Number, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

StockPublicationItemSchema.index({ tenantId: 1, publicationId: 1, category: 1 });
StockPublicationItemSchema.index({
  tenantId: 1,
  publicationId: 1,
  name: "text",
  genericName: "text",
  brandName: "text",
});

export const StockPublication: Model<IStockPublication> =
  mongoose.models.StockPublication ||
  mongoose.model<IStockPublication>("StockPublication", StockPublicationSchema);

export const StockPublicationItem: Model<IStockPublicationItem> =
  mongoose.models.StockPublicationItem ||
  mongoose.model<IStockPublicationItem>(
    "StockPublicationItem",
    StockPublicationItemSchema
  );
