import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { brandingSettingsSchema } from "@/lib/validators";
import { handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { PharmacyDetails, Tenant, TenantSettings } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "tenant:view");
    await connectDB();
    const tid = toObjectId(ctx.activeTenantId);
    const [tenant, settings, details] = await Promise.all([
      Tenant.findById(tid).lean(),
      TenantSettings.findOne({ tenantId: tid }).lean(),
      PharmacyDetails.findOne({ tenantId: tid }).lean(),
    ]);
    return NextResponse.json({ tenant, settings, details });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "branding:manage");
    const body = brandingSettingsSchema.parse(await req.json());
    await connectDB();

    const updated = await TenantSettings.findOneAndUpdate(
      scopedFilter(ctx.activeTenantId, {}),
      { $set: body },
      { new: true, upsert: true }
    ).lean();

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "settings.branding_update",
      resource: "tenantSettings",
      resourceId: ctx.activeTenantId,
      after: { templateKey: updated?.templateKey, primaryColor: updated?.primaryColor },
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
