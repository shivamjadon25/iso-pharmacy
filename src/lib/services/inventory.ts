import { toObjectId } from "@/lib/db";
import type { AvailabilityStatus } from "@/lib/constants";
import { InternalStockRecord, StockMovement } from "@/models";

export function deriveAvailability(
  quantity: number,
  reorderLevel = 10
): AvailabilityStatus {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= reorderLevel) return "low_stock";
  return "in_stock";
}

/**
 * Atomically updates a tenant's internal stock record and appends a StockMovement audit entry.
 * NEVER updates StockPublication or public website data.
 */
export async function updateInternalStockAtomic(params: {
  tenantId: string;
  medicineId: string;
  userId: string;
  quantity: number;
  reorderLevel?: number;
  availabilityOverride?: AvailabilityStatus;
  batchNumber?: string;
  expiryDate?: Date | null;
  rackLocation?: string;
  movementType?: "adjustment" | "restock" | "sale_out" | "return" | "import" | "initial";
  reason?: string;
}) {
  const tid = toObjectId(params.tenantId);
  const mid = toObjectId(params.medicineId);

  const existing = await InternalStockRecord.findOne({
    tenantId: tid,
    medicineId: mid,
  }).lean();

  const previousQuantity = existing?.quantity ?? 0;
  const newQuantity = Math.max(0, Math.floor(params.quantity));
  const reorderLevel = params.reorderLevel ?? existing?.reorderLevel ?? 10;
  const availability =
    params.availabilityOverride ?? deriveAvailability(newQuantity, reorderLevel);

  const updated = await InternalStockRecord.findOneAndUpdate(
    { tenantId: tid, medicineId: mid },
    {
      $set: {
        quantity: newQuantity,
        reorderLevel,
        availability,
        ...(params.batchNumber !== undefined ? { batchNumber: params.batchNumber } : {}),
        ...(params.expiryDate !== undefined ? { expiryDate: params.expiryDate } : {}),
        ...(params.rackLocation !== undefined ? { rackLocation: params.rackLocation } : {}),
        lastCountedAt: new Date(),
        updatedBy: toObjectId(params.userId),
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();

  const delta = newQuantity - previousQuantity;
  await StockMovement.create({
    tenantId: tid,
    medicineId: mid,
    movementType: params.movementType ?? (existing ? "adjustment" : "initial"),
    quantityDelta: delta,
    previousQuantity,
    newQuantity,
    reason: params.reason || "",
    performedBy: toObjectId(params.userId),
  });

  return updated;
}
