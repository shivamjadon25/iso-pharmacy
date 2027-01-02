import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { medicineSchema } from "@/lib/validators";
import { escapeRegex, parsePagination } from "@/lib/utils";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { updateInternalStockAtomic } from "@/lib/services/inventory";
import { recordAuditLog } from "@/lib/audit";
import {
  InternalStockRecord,
  Medicine,
  Subscription,
  SubscriptionPlan,
} from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "medicines:view");
    await connectDB();

    const searchParams = req.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(searchParams);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const includeArchived = searchParams.get("archived") === "true";

    const filter: Record<string, unknown> = scopedFilter(ctx.activeTenantId, {
      archived: includeArchived ? { $in: [true, false] } : false,
    });

    if (category && category !== "all") {
      filter.category = category;
    }

    if (search) {
      const safe = escapeRegex(search.slice(0, 100));
      filter.$or = [
        { name: { $regex: safe, $options: "i" } },
        { genericName: { $regex: safe, $options: "i" } },
        { brandName: { $regex: safe, $options: "i" } },
        { sku: { $regex: safe, $options: "i" } },
        { manufacturer: { $regex: safe, $options: "i" } },
      ];
    }

    const [medicines, total, categories] = await Promise.all([
      Medicine.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Medicine.countDocuments(filter),
      Medicine.distinct("category", scopedFilter(ctx.activeTenantId, { archived: false })),
    ]);

    const medIds = medicines.map((m) => m._id);
    const stocks = await InternalStockRecord.find(
      scopedFilter(ctx.activeTenantId, { medicineId: { $in: medIds } })
    ).lean();
    const stockMap = new Map(stocks.map((s) => [String(s.medicineId), s]));

    const items = medicines.map((med) => {
      const stock = stockMap.get(String(med._id));
      return {
        ...med,
        id: String(med._id),
        stock: stock
          ? {
              quantity: stock.quantity,
              reorderLevel: stock.reorderLevel,
              availability: stock.availability,
              batchNumber: stock.batchNumber || "",
              expiryDate: stock.expiryDate,
              rackLocation: stock.rackLocation || "",
              updatedAt: stock.updatedAt,
            }
          : {
              quantity: 0,
              reorderLevel: 10,
              availability: "out_of_stock",
              batchNumber: "",
              expiryDate: null,
              rackLocation: "",
              updatedAt: null,
            },
      };
    });

    return NextResponse.json({
      items,
      categories: categories.filter(Boolean).sort(),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "medicines:create");
    const data = medicineSchema.parse(await req.json());
    await connectDB();

    // Parallelize subscription lookup & current medicine count to avoid sequential Atlas round-trips
    const [sub, currentCount] = await Promise.all([
      Subscription.findOne(scopedFilter(ctx.activeTenantId, {}))
        .select("planKey")
        .sort({ createdAt: -1 })
        .lean(),
      Medicine.countDocuments(scopedFilter(ctx.activeTenantId, { archived: false })),
    ]);

    if (sub) {
      const plan = await SubscriptionPlan.findOne({ key: sub.planKey })
        .select("medicineLimit")
        .lean();
      if (plan && currentCount >= plan.medicineLimit) {
        throw new ApiError(
          403,
          `Plan limit reached (${plan.medicineLimit} medicines). Upgrade your plan to add more.`,
          "PLAN_LIMIT_REACHED"
        );
      }
    }

    // Pre-generate ID so Medicine creation and initial stock creation run in parallel
    const medObjectId = new mongoose.Types.ObjectId();
    const tenantObjectId = toObjectId(ctx.activeTenantId);
    const userObjectId = toObjectId(ctx.userId);
    const expiryDate = data.expiryDate ? new Date(data.expiryDate) : null;

    const [medicine, stock] = await Promise.all([
      Medicine.create({
        _id: medObjectId,
        tenantId: tenantObjectId,
        name: data.name,
        brandName: data.brandName,
        genericName: data.genericName,
        manufacturer: data.manufacturer,
        strength: data.strength,
        dosageForm: data.dosageForm,
        packSize: data.packSize,
        category: data.category,
        sku: data.sku,
        batchNumber: data.batchNumber,
        expiryDate,
        internalPurchasePrice: data.internalPurchasePrice ?? null,
        supplierName: data.supplierName,
        internalNotes: data.internalNotes,
        publicPrice: data.publicPrice ?? null,
        priceCategory: data.priceCategory,
        publishable: data.publishable,
        createdBy: userObjectId,
        updatedBy: userObjectId,
      }),
      updateInternalStockAtomic({
        tenantId: ctx.activeTenantId,
        medicineId: String(medObjectId),
        userId: ctx.userId,
        quantity: data.quantity ?? 0,
        reorderLevel: data.reorderLevel ?? 10,
        batchNumber: data.batchNumber,
        expiryDate,
        movementType: "initial",
        reason: "Initial medicine creation",
      }),
    ]);

    // Non-blocking audit log so the Save response returns immediately
    void recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "medicine.create",
      resource: "medicines",
      resourceId: String(medicine._id),
      after: { name: medicine.name, sku: medicine.sku },
    }).catch(() => {});

    return NextResponse.json(
      { medicine: { ...medicine.toObject(), id: String(medicine._id), stock } },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
