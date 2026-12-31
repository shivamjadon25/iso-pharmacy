import { NextRequest, NextResponse } from "next/server";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { stockUpdateSchema } from "@/lib/validators";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { updateInternalStockAtomic } from "@/lib/services/inventory";
import { recordAuditLog } from "@/lib/audit";
import { Medicine, StockMovement } from "@/models";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ medicineId: string }> }
) {
  try {
    const ctx = await requireTenantContext(req, "stock:history");
    const { medicineId } = await context.params;
    if (!isValidObjectId(medicineId)) {
      throw new ApiError(400, "Invalid medicine ID", "INVALID_ID");
    }

    await connectDB();
    const movements = await StockMovement.find(
      scopedFilter(ctx.activeTenantId, { medicineId: toObjectId(medicineId) })
    )
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("performedBy", "name email")
      .lean();

    return NextResponse.json({ movements });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ medicineId: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "stock:update");
    const { medicineId } = await context.params;
    if (!isValidObjectId(medicineId)) {
      throw new ApiError(400, "Invalid medicine ID", "INVALID_ID");
    }

    const data = stockUpdateSchema.parse(await req.json());
    await connectDB();

    // Strictly verify medicine belongs to authenticated tenant before updating stock
    const medicine = await Medicine.findOne(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(medicineId), archived: false })
    )
      .select("_id name sku")
      .lean();

    if (!medicine) {
      throw new ApiError(404, "Medicine not found in this pharmacy", "NOT_FOUND");
    }

    const updated = await updateInternalStockAtomic({
      tenantId: ctx.activeTenantId,
      medicineId,
      userId: ctx.userId,
      quantity: data.quantity,
      reorderLevel: data.reorderLevel,
      availabilityOverride: data.availabilityOverride,
      batchNumber: data.batchNumber,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
      rackLocation: data.rackLocation,
      movementType: data.movementType ?? "adjustment",
      reason: data.reason,
    });

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "stock.internal_update",
      resource: "internalStockRecords",
      resourceId: medicineId,
      after: { quantity: updated?.quantity, availability: updated?.availability },
    });

    return NextResponse.json({ stock: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
