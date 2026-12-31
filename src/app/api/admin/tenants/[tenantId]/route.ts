import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { brandingSettingsSchema } from "@/lib/validators";
import { ADMIN_GRANTABLE_OWNER_FEATURES, PERMISSIONS } from "@/lib/constants";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import {
  Domain,
  Licence,
  Pharmacist,
  PharmacyDetails,
  Tenant,
  TenantSettings,
  TenantUser,
} from "@/models";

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

    const [tenant, details, settings, licences, pharmacists, domains, ownerMember] =
      await Promise.all([
        Tenant.findById(tid).lean(),
        PharmacyDetails.findOne({ tenantId: tid }).lean(),
        TenantSettings.findOne({ tenantId: tid }).lean(),
        Licence.find({ tenantId: tid }).sort({ createdAt: -1 }).lean(),
        Pharmacist.find({ tenantId: tid }).sort({ isPrimary: -1, createdAt: -1 }).lean(),
        Domain.find({ tenantId: tid }).sort({ type: 1, createdAt: 1 }).lean(),
        TenantUser.findOne({ tenantId: tid, role: "pharmacy_owner" })
          .populate("userId", "name email")
          .lean(),
      ]);

    if (!tenant) {
      throw new ApiError(404, "Pharmacy not found", "NOT_FOUND");
    }

    const customPerms = ownerMember?.customPermissions || [];
    const grantedFeatureKeys = ADMIN_GRANTABLE_OWNER_FEATURES.filter((feat) =>
      feat.permissions.every((p) => customPerms.includes(p))
    ).map((feat) => feat.key);

    return NextResponse.json({
      tenant,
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
