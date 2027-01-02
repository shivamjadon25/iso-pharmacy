import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { hashPassword } from "@/lib/security/password";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { Session, TenantUser, User } from "@/models";

const updateOwnerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120).optional(),
  email: z.string().trim().email("Enter a valid email address").max(160).toLowerCase().optional(),
  phone: z.string().trim().max(30).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  newPassword: z
    .string()
    .optional()
    .refine(
      (val) => !val || val.length >= 8,
      "Password must be at least 8 characters"
    )
    .refine(
      (val) => !val || /[A-Za-z]/.test(val),
      "Password must contain at least one letter"
    )
    .refine(
      (val) => !val || /[0-9]/.test(val),
      "Password must contain at least one number"
    ),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ tenantId: string; userId: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const { tenantId, userId } = await context.params;

    if (!isValidObjectId(tenantId) || !isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid tenant or user ID", "INVALID_ID");
    }

    const data = updateOwnerSchema.parse(await req.json());
    await connectDB();

    const tid = toObjectId(tenantId);
    const uid = toObjectId(userId);

    const membership = await TenantUser.findOne({
      tenantId: tid,
      userId: uid,
    });
    if (!membership) {
      throw new ApiError(404, "Owner account not found for this pharmacy", "NOT_FOUND");
    }

    const user = await User.findById(uid);
    if (!user) {
      throw new ApiError(404, "User account not found", "NOT_FOUND");
    }
    if (user.isSuperAdmin) {
      throw new ApiError(
        403,
        "Cannot modify a Super Admin account from pharmacy owner settings.",
        "FORBIDDEN"
      );
    }

    const before = {
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      status: user.status,
    };

    if (data.email && data.email !== user.email) {
      const clash = await User.findOne({
        email: data.email,
        _id: { $ne: uid },
      }).lean();
      if (clash) {
        throw new ApiError(
          409,
          "Another account already uses this email address.",
          "EMAIL_EXISTS"
        );
      }
      user.email = data.email;
    }

    if (data.name !== undefined) user.name = data.name;
    if (data.phone !== undefined) user.phone = data.phone;

    let passwordChanged = false;
    if (data.newPassword && data.newPassword.trim().length > 0) {
      user.passwordHash = await hashPassword(data.newPassword);
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
      passwordChanged = true;
    }

    if (data.status !== undefined) {
      user.status = data.status;
      membership.status = data.status === "disabled" ? "revoked" : "active";
      if (data.status === "active") {
        user.failedLoginAttempts = 0;
        user.lockedUntil = null;
      }
      await membership.save();
    }

    await user.save();

    if (passwordChanged || data.status === "disabled") {
      await Session.deleteMany({ userId: uid });
    }

    await recordAuditLog({
      tenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "admin.tenant_owner_update",
      resource: "users",
      resourceId: userId,
      before,
      after: {
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        status: user.status,
        passwordChanged,
      },
      severity: "security",
    });

    return NextResponse.json({
      ok: true,
      passwordChanged,
      user: {
        _id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        status: user.status,
        lastLoginAt: user.lastLoginAt,
      },
      membershipStatus: membership.status,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ tenantId: string; userId: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const { tenantId, userId } = await context.params;

    if (!isValidObjectId(tenantId) || !isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid tenant or user ID", "INVALID_ID");
    }

    await connectDB();
    const tid = toObjectId(tenantId);
    const uid = toObjectId(userId);

    const membership = await TenantUser.findOneAndDelete({
      tenantId: tid,
      userId: uid,
      role: "pharmacy_owner",
    }).lean();

    if (!membership) {
      throw new ApiError(404, "Owner membership not found", "NOT_FOUND");
    }

    await Session.deleteMany({ userId: uid, activeTenantId: tid });

    await recordAuditLog({
      tenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "admin.tenant_owner_remove",
      resource: "tenantUsers",
      resourceId: String(membership._id),
      severity: "security",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
