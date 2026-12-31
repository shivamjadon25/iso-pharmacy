import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { getSession } from "@/lib/auth/session";
import { handleApiError } from "@/lib/security/http";
import { Subscription, Tenant, TenantSettings, TenantUser } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getSession(req);
    if (!ctx) {
      return NextResponse.json({ user: null, tenant: null }, { status: 200 });
    }

    await connectDB();

    let tenant = null;
    let subscription = null;
    let tenantSettings = null;

    if (ctx.activeTenantId) {
      const tid = toObjectId(ctx.activeTenantId);
      [tenant, subscription, tenantSettings] = await Promise.all([
        Tenant.findById(tid)
          .select("name slug pharmacyType status onboardingStep onboardingCompleted lastPublishedAt activePublicationId")
          .lean(),
        Subscription.findOne({ tenantId: tid })
          .sort({ createdAt: -1 })
          .select("planKey billingCycle status currentPeriodEnd")
          .lean(),
        TenantSettings.findOne({ tenantId: tid })
          .select("logoUrl")
          .lean(),
      ]);
    }

    const memberships = await TenantUser.find({
      userId: toObjectId(ctx.userId),
      status: "active",
    })
      .populate("tenantId", "name slug pharmacyType status")
      .lean();

    return NextResponse.json({
      user: {
        id: ctx.userId,
        name: ctx.name,
        email: ctx.email,
        isSuperAdmin: ctx.isSuperAdmin,
        mfaEnabled: ctx.mfaEnabled,
        role: ctx.role,
        permissions: ctx.permissions,
      },
      tenant: tenant ? { ...tenant, logoUrl: tenantSettings?.logoUrl || null } : null,
      subscription,
      memberships: memberships.map((m) => ({
        tenant: m.tenantId,
        role: m.role,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
