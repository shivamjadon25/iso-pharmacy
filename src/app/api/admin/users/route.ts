import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { hashPassword } from "@/lib/security/password";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { User } from "@/models";

const createSuperAdminSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).toLowerCase(),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Password must contain letters")
    .regex(/[0-9]/, "Password must contain numbers"),
});

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin(req);
    await connectDB();

    const admins = await User.find({ isSuperAdmin: true })
      .select("_id name email status mfaEnabled lastLoginAt createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      admins: admins.map((a) => ({
        id: String(a._id),
        name: a.name,
        email: a.email,
        status: a.status,
        mfaEnabled: a.mfaEnabled,
        lastLoginAt: a.lastLoginAt,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const data = createSuperAdminSchema.parse(await req.json());
    await connectDB();

    const existing = await User.findOne({ email: data.email }).lean();
    if (existing) {
      throw new ApiError(409, "An account with this email already exists.", "EMAIL_EXISTS");
    }

    const passwordHash = await hashPassword(data.password);
    const created = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      isSuperAdmin: true,
      status: "active",
      emailVerified: true,
    });

    await recordAuditLog({
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "admin.super_admin_create",
      resource: "users",
      resourceId: String(created._id),
      after: { email: created.email, name: created.name },
      severity: "security",
    });

    return NextResponse.json(
      {
        admin: {
          id: String(created._id),
          name: created.name,
          email: created.email,
          status: created.status,
          mfaEnabled: created.mfaEnabled,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
