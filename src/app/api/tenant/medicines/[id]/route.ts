import { NextRequest, NextResponse } from "next/server";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { medicineUpdateSchema } from "@/lib/validators";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { InternalStockRecord, Medicine, StockMovement } from "@/models";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireTenantContext(req, "medicines:view");
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid medicine ID", "INVALID_ID");
    }

    await connectDB();
    const medicine = await Medicine.findOne(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) })
    ).lean();

    if (!medicine) {
      throw new ApiError(404, "Medicine not found", "NOT_FOUND");
    }

    const stock = await InternalStockRecord.findOne(
      scopedFilter(ctx.activeTenantId, { medicineId: medicine._id })
    ).lean();

    return NextResponse.json({ medicine: { ...medicine, id: String(medicine._id), stock } });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "medicines:edit");
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid medicine ID", "INVALID_ID");
    }

    const data = medicineUpdateSchema.parse(await req.json());
    await connectDB();

    const existing = await Medicine.findOne(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) })
    ).lean();

    if (!existing) {
      throw new ApiError(404, "Medicine not found", "NOT_FOUND");
    }

    const update: Record<string, unknown> = {
      ...data,
      updatedBy: toObjectId(ctx.userId),
    };
    if (data.expiryDate !== undefined) {
      update.expiryDate = data.expiryDate ? new Date(data.expiryDate) : null;
    }

    const updated = await Medicine.findOneAndUpdate(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) }),
      { $set: update },
      { new: true }
    ).lean();

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "medicine.update",
      resource: "medicines",
      resourceId: id,
      before: { name: existing.name, sku: existing.sku, publicPrice: existing.publicPrice },
      after: { name: updated?.name, sku: updated?.sku, publicPrice: updated?.publicPrice },
    });

    return NextResponse.json({ medicine: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "medicines:delete");
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid medicine ID", "INVALID_ID");
    }

    const permanent = req.nextUrl.searchParams.get("permanent") === "true";
    await connectDB();

    if (permanent) {
      const deleted = await Medicine.findOneAndDelete(
        scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) })
      ).lean();
      if (!deleted) {
        throw new ApiError(404, "Medicine not found", "NOT_FOUND");
      }

      await Promise.all([
        InternalStockRecord.deleteMany(
          scopedFilter(ctx.activeTenantId, { medicineId: toObjectId(id) })
        ),
        StockMovement.deleteMany(
          scopedFilter(ctx.activeTenantId, { medicineId: toObjectId(id) })
        ),
      ]);

      await recordAuditLog({
        tenantId: ctx.activeTenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "medicine.delete_permanent",
        resource: "medicines",
        resourceId: id,
        before: { name: deleted.name, sku: deleted.sku },
        severity: "warning",
      });

      return NextResponse.json({ ok: true, id, permanent: true });
    }

    const archived = await Medicine.findOneAndUpdate(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) }),
      { $set: { archived: true, updatedBy: toObjectId(ctx.userId) } },
      { new: true }
    ).lean();

    if (!archived) {
      throw new ApiError(404, "Medicine not found", "NOT_FOUND");
    }

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "medicine.archive",
      resource: "medicines",
      resourceId: id,
      after: { sku: archived.sku, archived: true },
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
