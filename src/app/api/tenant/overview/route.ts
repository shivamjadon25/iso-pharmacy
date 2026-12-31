import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { handleApiError } from "@/lib/security/http";
import { getPublicSiteUrl, isStalePublication } from "@/lib/utils";
import { getEnv } from "@/lib/env";
import {
  Domain,
  InternalStockRecord,
  Licence,
  Medicine,
  Notification,
  Pharmacist,
  StockPublication,
  Subscription,
  Tenant,
  TenantUser,
} from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "tenant:view");
    await connectDB();
    const tid = toObjectId(ctx.activeTenantId);

    const [
      tenant,
      totalMedicines,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      latestPublication,
      staffCount,
      licences,
      pharmacists,
      subscription,
      customDomain,
      notifications,
    ] = await Promise.all([
      Tenant.findById(tid).lean(),
      Medicine.countDocuments(scopedFilter(ctx.activeTenantId, { archived: false })),
      InternalStockRecord.countDocuments(
        scopedFilter(ctx.activeTenantId, { availability: "in_stock" })
      ),
      InternalStockRecord.countDocuments(
        scopedFilter(ctx.activeTenantId, { availability: "low_stock" })
      ),
      InternalStockRecord.countDocuments(
        scopedFilter(ctx.activeTenantId, { availability: "out_of_stock" })
      ),
      StockPublication.findOne(scopedFilter(ctx.activeTenantId, { status: "active" }))
        .sort({ version: -1 })
        .lean(),
      TenantUser.countDocuments(scopedFilter(ctx.activeTenantId, { status: "active" })),
      Licence.find(scopedFilter(ctx.activeTenantId, {})).lean(),
      Pharmacist.find(scopedFilter(ctx.activeTenantId, {})).lean(),
      Subscription.findOne(scopedFilter(ctx.activeTenantId, {}))
        .sort({ createdAt: -1 })
        .lean(),
      Domain.findOne(
        scopedFilter(ctx.activeTenantId, {
          type: "custom",
          status: "verified",
          isPrimary: true,
        })
      ).lean(),
      Notification.find(scopedFilter(ctx.activeTenantId, {}))
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const staleDays = getEnv().STALE_PUBLICATION_DAYS;
    const isStale = isStalePublication(latestPublication?.publishedAt, staleDays);

    return NextResponse.json({
      tenant: tenant
        ? {
            id: String(tenant._id),
            name: tenant.name,
            slug: tenant.slug,
            pharmacyType: tenant.pharmacyType,
            status: tenant.status,
            onboardingCompleted: tenant.onboardingCompleted,
            onboardingStep: tenant.onboardingStep,
            publicUrl: getPublicSiteUrl(tenant.slug, customDomain?.hostname || null),
          }
        : null,
      metrics: {
        totalMedicines,
        inStockCount,
        lowStockCount,
        outOfStockCount,
        staffCount,
        publishedItemCount: latestPublication?.itemCount ?? 0,
        lastPublishedAt: latestPublication?.publishedAt ?? null,
        latestVersion: latestPublication?.version ?? 0,
        isStale,
      },
      compliance: {
        licenceCount: licences.length,
        licenceStatus: licences[0]?.verificationStatus ?? "not_submitted",
        pharmacistCount: pharmacists.length,
        pharmacistStatus: pharmacists[0]?.verificationStatus ?? "not_submitted",
      },
      subscription,
      notifications,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
