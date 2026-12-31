import { NextRequest, NextResponse } from "next/server";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { staffInviteSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/security/password";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import {
  Subscription,
  SubscriptionPlan,
  TenantUser,
  User,
} from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "staff:view");
    await connectDB();

    const members = await TenantUser.find(
      scopedFilter(ctx.activeTenantId, {})
    )
      .populate("userId", "name email phone status lastLoginAt")
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json({
      members: members.map((m) => ({
        id: String(m._id),
        role: m.role,
        status: m.status,
        customPermissions: m.customPermissions,
        deniedPermissions: m.deniedPermissions,
        user: m.userId,
        createdAt: m.createdAt,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "staff:manage");
    const data = staffInviteSchema.parse(await req.json());
    await connectDB();

    // Enforce plan staff limit
    const sub = await Subscription.findOne(scopedFilter(ctx.activeTenantId, {}))
      .sort({ createdAt: -1 })
      .lean();
    if (sub) {
      const plan = await SubscriptionPlan.findOne({ key: sub.planKey }).lean();
      if (plan) {
        const staffCount = await TenantUser.countDocuments(
          scopedFilter(ctx.activeTenantId, {
            role: { $in: ["pharmacy_manager", "pharmacy_staff"] },
            status: "active",
          })
        );
        if (staffCount >= plan.staffLimit) {
          throw new ApiError(
            403,
            `Plan staff limit reached (${plan.staffLimit}). Upgrade to add more staff.`,
            "PLAN_LIMIT_REACHED"
          );
        }
      }
    }

    let user = await User.findOne({ email: data.email });
    if (!user) {
      const passwordHash = await hashPassword(data.password);
      user = await User.create({
        name: data.name,
        email: data.email,
        passwordHash,
        isSuperAdmin: false,
        status: "active",
      });
    }

    const membership = await TenantUser.findOneAndUpdate(
      { tenantId: toObjectId(ctx.activeTenantId), userId: user._id },
      {
        $set: {
          role: data.role,
          customPermissions: data.customPermissions,
          deniedPermissions: data.deniedPermissions,
          status: "active",
          invitedBy: toObjectId(ctx.userId),
        },
      },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "staff.invite",
      resource: "tenantUsers",
      resourceId: String(membership._id),
      after: { email: data.email, role: data.role },
    });

    return NextResponse.json({ member: membership }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "staff:manage");
    const id = req.nextUrl.searchParams.get("id");
    if (!id || !isValidObjectId(id)) {
      throw new ApiError(400, "Invalid member ID", "INVALID_ID");
    }

    await connectDB();
    const updated = await TenantUser.findOneAndUpdate(
      scopedFilter(ctx.activeTenantId, {
        _id: toObjectId(id),
        role: { $ne: "pharmacy_owner" },
      }),
      { $set: { status: "revoked" } },
      { new: true }
    ).lean();

    if (!updated) {
      throw new ApiError(404, "Staff member not found or cannot revoke owner", "NOT_FOUND");
    }

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "staff.revoke",
      resource: "tenantUsers",
      resourceId: id,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
