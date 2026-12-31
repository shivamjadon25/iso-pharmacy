import mongoose, { Schema, type Model, type Types } from "mongoose";
import { AVAILABILITY_STATUSES, type AvailabilityStatus } from "@/lib/constants";

export interface IMedicineCategory {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MedicineCategorySchema = new Schema<IMedicineCategory>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, default: "", maxlength: 300 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

MedicineCategorySchema.index({ tenantId: 1, slug: 1 }, { unique: true });

export interface IMedicine {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: string;
  sku: string;
  batchNumber?: string;
  expiryDate?: Date | null;
  // Internal only: never exposed publicly unless explicitly allowed
  internalPurchasePrice?: number | null;
  supplierName?: string;
  internalNotes?: string;
  // Publicly publishable fields
  publicPrice?: number | null;
  priceCategory?: string;
  publishable: boolean;
  archived: boolean;
  createdBy?: Types.ObjectId | null;
  updatedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const MedicineSchema = new Schema<IMedicine>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    brandName: { type: String, default: "", trim: true, maxlength: 160 },
    genericName: { type: String, default: "", trim: true, maxlength: 200 },
    manufacturer: { type: String, default: "", trim: true, maxlength: 160 },
    strength: { type: String, default: "", trim: true, maxlength: 80 },
    dosageForm: { type: String, default: "Tablet", trim: true, maxlength: 80 },
    packSize: { type: String, default: "", trim: true, maxlength: 80 },
    category: { type: String, default: "General", trim: true, maxlength: 80 },
    sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 64 },
    batchNumber: { type: String, default: "", trim: true, maxlength: 80 },
    expiryDate: { type: Date, default: null },
    internalPurchasePrice: { type: Number, default: null, min: 0 },
    supplierName: { type: String, default: "", trim: true, maxlength: 160 },
    internalNotes: { type: String, default: "", maxlength: 1000 },
    publicPrice: { type: Number, default: null, min: 0 },
    priceCategory: { type: String, default: "Standard MRP", trim: true, maxlength: 80 },
    publishable: { type: Boolean, default: true },
    archived: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

MedicineSchema.index({ tenantId: 1, sku: 1 }, { unique: true });
MedicineSchema.index({ tenantId: 1, archived: 1, category: 1 });
MedicineSchema.index({ tenantId: 1, name: "text", genericName: "text", brandName: "text", manufacturer: "text" });

export interface IInternalStockRecord {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  medicineId: Types.ObjectId;
  quantity: number;
  reorderLevel: number;
  availability: AvailabilityStatus;
  batchNumber?: string;
  expiryDate?: Date | null;
  rackLocation?: string;
  lastCountedAt?: Date | null;
  updatedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const InternalStockRecordSchema = new Schema<IInternalStockRecord>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    medicineId: { type: Schema.Types.ObjectId, ref: "Medicine", required: true },
    quantity: { type: Number, required: true, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 10, min: 0 },
    availability: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: "out_of_stock",
    },
    batchNumber: { type: String, default: "" },
    expiryDate: { type: Date, default: null },
    rackLocation: { type: String, default: "" },
    lastCountedAt: { type: Date, default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

InternalStockRecordSchema.index(
  { tenantId: 1, medicineId: 1 },
  { unique: true }
);
InternalStockRecordSchema.index({ tenantId: 1, availability: 1 });

export interface IStockMovement {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  medicineId: Types.ObjectId;
  movementType: "adjustment" | "restock" | "sale_out" | "return" | "import" | "initial";
  quantityDelta: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  performedBy: Types.ObjectId;
  createdAt: Date;
}

const StockMovementSchema = new Schema<IStockMovement>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    medicineId: { type: Schema.Types.ObjectId, ref: "Medicine", required: true },
    movementType: {
      type: String,
      enum: ["adjustment", "restock", "sale_out", "return", "import", "initial"],
      required: true,
    },
    quantityDelta: { type: Number, required: true },
    previousQuantity: { type: Number, required: true },
    newQuantity: { type: Number, required: true },
    reason: { type: String, default: "", maxlength: 300 },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

StockMovementSchema.index({ tenantId: 1, medicineId: 1, createdAt: -1 });
StockMovementSchema.index({ tenantId: 1, createdAt: -1 });

export const MedicineCategory: Model<IMedicineCategory> =
  mongoose.models.MedicineCategory ||
  mongoose.model<IMedicineCategory>("MedicineCategory", MedicineCategorySchema);

export const Medicine: Model<IMedicine> =
  mongoose.models.Medicine || mongoose.model<IMedicine>("Medicine", MedicineSchema);

export const InternalStockRecord: Model<IInternalStockRecord> =
  mongoose.models.InternalStockRecord ||
  mongoose.model<IInternalStockRecord>(
    "InternalStockRecord",
    InternalStockRecordSchema
  );

export const StockMovement: Model<IStockMovement> =
  mongoose.models.StockMovement ||
  mongoose.model<IStockMovement>("StockMovement", StockMovementSchema);
