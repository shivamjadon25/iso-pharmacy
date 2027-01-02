import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { brandingSettingsSchema } from "@/lib/validators";
import { ADMIN_GRANTABLE_OWNER_FEATURES, PERMISSIONS } from "@/lib/constants";
import { hashPassword } from "@/lib/security/password";
import { getTenantPlan } from "@/lib/services/plan-guard";
import { removeDomainFromVercel } from "@/lib/vercel-domains";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import {
  ComplianceCheck,
  Domain,
  InternalStockRecord,
  Invoice,
  Licence,
  Medicine,
  MedicineCategory,
  Notification,
  OnboardingInquiry,
  Payment,
  Pharmacist,
  PharmacyDetails,
  Session,
  StockMovement,
  StockPublication,
  StockPublicationItem,
  Subscription,
  SupportTicket,
  Tenant,
  TenantSettings,
  TenantUser,
  UploadedFile,
  User,
} from "@/models";

const createOwnerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address").max(160).toLowerCase(),
  phone: z.string().trim().max(30).optional().default(""),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
});

const adminTenantPatchSchema = z.object({
  settings: brandingSettingsSchema.optional(),
  details: z
    .object({
      pharmacyName: z.string().trim().min(1).max(160).optional(),
      legalBusinessName: z.string().trim().max(160).optional(),
      ownerName: z.string().trim().max(120).optional(),
      email: z.string().trim().email().max(160).optional(),
      phone: z.string().trim().max(30).optional(),
      whatsappNumber: z.string().trim().max(30).optional(),
      addressLine1: z.string().trim().max(240).optional(),
      addressLine2: z.string().trim().max(240).optional(),
      city: z.string().trim().max(100).optional(),
      district: z.string().trim().max(100).optional(),
      state: z.string().trim().max(100).optional(),
      pinCode: z.string().trim().max(20).optional(),
      googleMapsUrl: z.string().max(500).optional(),
      description: z.string().max(2000).optional(),
      hospitalName: z.string().max(200).optional(),
      hospitalAddress: z.string().max(300).optional(),
      hospitalDepartment: z.string().max(160).optional(),
      hospitalRegistrationDetails: z.string().max(160).optional(),
    })
    .optional(),
  grantedOwnerFeatureKeys: z.array(z.string()).optional(),
  ownerCustomPermissions: z.array(z.string()).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ tenantId: string }> }
) {
  try {
    await requireSuperAdmin(req);
    const { tenantId } = await context.params;
    if (!isValidObjectId(tenantId)) {
      throw new ApiError(400, "Invalid tenant ID", "INVALID_ID");
    }

    await connectDB();
    const tid = toObjectId(tenantId);

    const [tenant, details, settings, licences, pharmacists, domains, ownerMembers, plan] =
      await Promise.all([
        Tenant.findById(tid).lean(),
        PharmacyDetails.findOne({ tenantId: tid }).lean(),
        TenantSettings.findOne({ tenantId: tid }).lean(),
        Licence.find({ tenantId: tid }).sort({ createdAt: -1 }).lean(),
        Pharmacist.find({ tenantId: tid }).sort({ isPrimary: -1, createdAt: -1 }).lean(),
        Domain.find({ tenantId: tid }).sort({ type: 1, createdAt: 1 }).lean(),
        TenantUser.find({ tenantId: tid, role: "pharmacy_owner" })
          .populate("userId", "name email phone status lastLoginAt lockedUntil")
          .sort({ createdAt: 1 })
          .lean(),
        getTenantPlan(tenantId),
      ]);

    if (!tenant) {
      throw new ApiError(404, "Pharmacy not found", "NOT_FOUND");
    }

    const ownerMember = ownerMembers[0] || null;
    const customPerms = ownerMember?.customPermissions || [];
    const grantedFeatureKeys = ADMIN_GRANTABLE_OWNER_FEATURES.filter((feat) =>
      feat.permissions.every((p) => customPerms.includes(p))
    ).map((feat) => feat.key);

    return NextResponse.json({
      tenant,
      plan,
      details,
      settings,
      licences,
      pharmacists,
      domains,
      owner: ownerMember
        ? {
            membershipId: String(ownerMember._id),
            user: ownerMember.userId,
            customPermissions: customPerms,
            grantedFeatureKeys,
          }
        : null,
      owners: ownerMembers.map((m) => ({
        membershipId: String(m._id),
        user: m.userId,
        status: m.status,
        createdAt: m.createdAt,
      })),
      availableFeatures: ADMIN_GRANTABLE_OWNER_FEATURES,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ tenantId: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const { tenantId } = await context.params;
    if (!isValidObjectId(tenantId)) {
      throw new ApiError(400, "Invalid tenant ID", "INVALID_ID");
    }

    const data = adminTenantPatchSchema.parse(await req.json());
    await connectDB();
    const tid = toObjectId(tenantId);

    const tenant = await Tenant.findById(tid).lean();
    if (!tenant) throw new ApiError(404, "Pharmacy not found", "NOT_FOUND");

    // Enforce plan restrictions server-side so Basic pharmacies cannot accidentally receive Standard/Hospital features
    const plan = await getTenantPlan(tenantId);
    if (
      data.settings?.templateKey &&
      plan.allowedTemplateKeys.length > 0 &&
      plan.planKey === "basic" &&
      !plan.allowedTemplateKeys.includes(data.settings.templateKey)
    ) {
      throw new ApiError(
        403,
        `Template "${data.settings.templateKey}" requires the Standard or Hospital Pharmacy plan. Please upgrade this pharmacy's plan first.`,
        "PLAN_UPGRADE_REQUIRED"
      );
    }

    if (
      data.grantedOwnerFeatureKeys?.includes("domains") &&
      !plan.customDomainAllowed
    ) {
      throw new ApiError(
        403,
        `Custom Domain access is not available on the ${plan.name} plan. Upgrade to Standard or Hospital Pharmacy first.`,
        "PLAN_UPGRADE_REQUIRED"
      );
    }

    if (data.settings) {
      await TenantSettings.findOneAndUpdate(
        { tenantId: tid },
        { $set: data.settings },
        { upsert: true, new: true }
      );
    }

    if (data.details) {
      await PharmacyDetails.findOneAndUpdate(
        { tenantId: tid },
        { $set: data.details },
        { upsert: true, new: true }
      );
      if (data.details.pharmacyName) {
        await Tenant.updateOne(
          { _id: tid },
          { $set: { name: data.details.pharmacyName } }
        );
      }
    }

    let updatedOwnerPermissions: string[] | null = null;
    if (data.grantedOwnerFeatureKeys !== undefined) {
      const nextPerms = new Set<string>();
      for (const key of data.grantedOwnerFeatureKeys) {
        const feat = ADMIN_GRANTABLE_OWNER_FEATURES.find((f) => f.key === key);
        if (feat) {
          for (const p of feat.permissions) nextPerms.add(p);
        }
      }
      updatedOwnerPermissions = Array.from(nextPerms);
    } else if (data.ownerCustomPermissions !== undefined) {
      const validSet = new Set<string>(PERMISSIONS);
      updatedOwnerPermissions = data.ownerCustomPermissions.filter((p) =>
        validSet.has(p)
      );
    }

    if (updatedOwnerPermissions !== null) {
      await TenantUser.updateMany(
        { tenantId: tid, role: "pharmacy_owner" },
        { $set: { customPermissions: updatedOwnerPermissions } }
      );
    }

    await recordAuditLog({
      tenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "admin.tenant_customize",
      resource: "tenants",
      resourceId: tenantId,
      after: {
        updatedSettings: Boolean(data.settings),
        updatedDetails: Boolean(data.details),
        ownerPermissionsUpdated: updatedOwnerPermissions !== null,
        grantedOwnerFeatureKeys: data.grantedOwnerFeatureKeys,
      },
      severity: "security",
    });

    return NextResponse.json({
      ok: true,
      customPermissions: updatedOwnerPermissions,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ tenantId: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const { tenantId } = await context.params;
    if (!isValidObjectId(tenantId)) {
      throw new ApiError(400, "Invalid tenant ID", "INVALID_ID");
    }

    const data = createOwnerSchema.parse(await req.json());
    await connectDB();
    const tid = toObjectId(tenantId);

    const tenant = await Tenant.findById(tid).select("_id name").lean();
    if (!tenant) throw new ApiError(404, "Pharmacy not found", "NOT_FOUND");

    let user = await User.findOne({ email: data.email });
    if (user?.isSuperAdmin) {
      throw new ApiError(
        400,
        "Cannot assign a Super Admin email as a pharmacy owner account.",
        "INVALID_OWNER_EMAIL"
      );
    }

    const existed = Boolean(user);
    const passwordHash = await hashPassword(data.password);

    if (!user) {
      user = await User.create({
        name: data.name,
        email: data.email,
        phone: data.phone || "",
        passwordHash,
        isSuperAdmin: false,
        status: "active",
        emailVerified: true,
      });
    } else {
      user.name = data.name;
      if (data.phone) user.phone = data.phone;
      user.passwordHash = passwordHash;
      user.status = "active";
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
      await user.save();
    }

    // Inherit any customPermissions already granted to existing owners of this tenant
    const existingOwner = await TenantUser.findOne({
      tenantId: tid,
      role: "pharmacy_owner",
      status: "active",
    })
      .select("customPermissions")
      .lean();

    const membership = await TenantUser.findOneAndUpdate(
      { tenantId: tid, userId: user._id },
      {
        $set: {
          role: "pharmacy_owner",
          status: "active",
          customPermissions: existingOwner?.customPermissions || [],
          invitedBy: toObjectId(ctx.userId),
        },
      },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      tenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: existed ? "admin.tenant_owner_link_update" : "admin.tenant_owner_create",
      resource: "tenantUsers",
      resourceId: String(membership._id),
      after: { email: user.email, name: user.name, existed },
      severity: "security",
    });

    return NextResponse.json(
      {
        existed,
        owner: {
          membershipId: String(membership._id),
          user: {
            _id: String(user._id),
            name: user.name,
            email: user.email,
            phone: user.phone || "",
            status: user.status,
          },
          status: membership.status,
        },
      },
      { status: existed ? 200 : 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

/**
 * Permanently cascade-deletes a pharmacy tenant and ALL related records
 * (domains on Vercel, settings, details, licences, pharmacists, uploaded files,
 * medicines, stock, publications, billing, notifications, tickets, memberships).
 * Super Admin only.
 */
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ tenantId: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const { tenantId } = await context.params;
    if (!isValidObjectId(tenantId)) {
      throw new ApiError(400, "Invalid tenant ID", "INVALID_ID");
    }

    await connectDB();
    const tid = toObjectId(tenantId);
    const tenant = await Tenant.findById(tid).select("_id name slug").lean();
    if (!tenant) {
      throw new ApiError(404, "Pharmacy not found", "NOT_FOUND");
    }

    // 1. Remove domains from Vercel before deleting DB records
    const domains = await Domain.find({ tenantId: tid }).select("hostname").lean();
    await Promise.all(domains.map((d) => removeDomainFromVercel(d.hostname)));

    // 2. Collect member userIds so we can clean up orphaned non-admin users
    const memberships = await TenantUser.find({ tenantId: tid }).select("userId").lean();
    const candidateUserIds = memberships.map((m) => m.userId);

    // 3. Cascade delete all tenant-scoped collections
    await Promise.all([
      Domain.deleteMany({ tenantId: tid }),
      TenantSettings.deleteMany({ tenantId: tid }),
      PharmacyDetails.deleteMany({ tenantId: tid }),
      Licence.deleteMany({ tenantId: tid }),
      Pharmacist.deleteMany({ tenantId: tid }),
      UploadedFile.deleteMany({ tenantId: tid }),
      MedicineCategory.deleteMany({ tenantId: tid }),
      Medicine.deleteMany({ tenantId: tid }),
      InternalStockRecord.deleteMany({ tenantId: tid }),
      StockMovement.deleteMany({ tenantId: tid }),
      StockPublication.deleteMany({ tenantId: tid }),
      StockPublicationItem.deleteMany({ tenantId: tid }),
      Subscription.deleteMany({ tenantId: tid }),
      Payment.deleteMany({ tenantId: tid }),
      Invoice.deleteMany({ tenantId: tid }),
      Notification.deleteMany({ tenantId: tid }),
      SupportTicket.deleteMany({ tenantId: tid }),
      ComplianceCheck.deleteMany({ tenantId: tid }),
      TenantUser.deleteMany({ tenantId: tid }),
      Session.updateMany({ activeTenantId: tid }, { $set: { activeTenantId: null } }),
      OnboardingInquiry.updateMany({ tenantId: tid }, { $set: { tenantId: null } }),
    ]);

    // 4. Delete tenant record itself
    await Tenant.deleteOne({ _id: tid });

    // 5. Remove orphaned non-super-admin users who belong to zero other pharmacies
    for (const uid of candidateUserIds) {
      const remaining = await TenantUser.countDocuments({ userId: uid });
      if (remaining === 0) {
        const deletedUser = await User.findOneAndDelete({
          _id: uid,
          isSuperAdmin: false,
        }).lean();
        if (deletedUser) {
          await Session.deleteMany({ userId: uid });
        }
      }
    }

    await recordAuditLog({
      tenantId: null,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "admin.tenant_delete_permanent",
      resource: "tenants",
      resourceId: tenantId,
      before: { name: tenant.name, slug: tenant.slug },
      severity: "security",
    });

    return NextResponse.json({ ok: true, deletedSlug: tenant.slug });
  } catch (err) {
    return handleApiError(err);
  }
}
