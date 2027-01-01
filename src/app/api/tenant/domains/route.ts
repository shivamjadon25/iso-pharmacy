import { NextRequest, NextResponse } from "next/server";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { domainCreateSchema } from "@/lib/validators";
import { generateOpaqueToken } from "@/lib/security/crypto";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { Domain, Subscription, SubscriptionPlan } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "tenant:view");
    await connectDB();
    const domains = await Domain.find(scopedFilter(ctx.activeTenantId, {}))
      .sort({ type: 1, createdAt: 1 })
      .lean();
    return NextResponse.json({ domains });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "domain:manage");
    const data = domainCreateSchema.parse(await req.json());
    await connectDB();

    // Check plan custom domain eligibility
    const sub = await Subscription.findOne(scopedFilter(ctx.activeTenantId, {}))
      .sort({ createdAt: -1 })
      .lean();
    if (sub) {
      const plan = await SubscriptionPlan.findOne({ key: sub.planKey }).lean();
      if (plan && !plan.customDomainAllowed) {
        throw new ApiError(
          403,
          "Custom domains require the Standard or Hospital Pharmacy plan.",
          "PLAN_UPGRADE_REQUIRED"
        );
      }
    }

    const baseDomain = (
      process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in"
    ).toLowerCase();
    if (data.hostname === baseDomain || data.hostname.endsWith(`.${baseDomain}`)) {
      throw new ApiError(
        400,
        "Cannot register a platform subdomain as a custom domain.",
        "INVALID_CUSTOM_DOMAIN"
      );
    }

    const verificationToken = `isopharmacy-verify=${generateOpaqueToken(16)}`;
    const domain = await Domain.create({
      tenantId: toObjectId(ctx.activeTenantId),
      hostname: data.hostname,
      type: "custom",
      status: "pending",
      isPrimary: false,
      verificationToken,
      sslStatus: "pending",
    });

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "domain.create",
      resource: "domains",
      resourceId: String(domain._id),
      after: { hostname: domain.hostname, status: "pending" },
    });

    return NextResponse.json({ domain }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "domain:manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id || !isValidObjectId(id)) {
      throw new ApiError(400, "Invalid domain ID", "INVALID_ID");
    }

    await connectDB();
    const deleted = await Domain.findOneAndDelete(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(id), type: "custom" })
    );
    if (!deleted) {
      throw new ApiError(404, "Custom domain not found", "NOT_FOUND");
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
