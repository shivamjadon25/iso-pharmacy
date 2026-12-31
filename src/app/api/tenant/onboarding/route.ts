import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext } from "@/lib/tenant/context";
import { onboardingStepSchema } from "@/lib/validators";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { slugifySubdomain } from "@/lib/utils";
import {
  Domain,
  Licence,
  Pharmacist,
  PharmacyDetails,
  Tenant,
  TenantSettings,
} from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "tenant:view");
    await connectDB();
    const tid = toObjectId(ctx.activeTenantId);

    const [tenant, details, settings, licence, pharmacist] = await Promise.all([
      Tenant.findById(tid).lean(),
      PharmacyDetails.findOne({ tenantId: tid }).lean(),
      TenantSettings.findOne({ tenantId: tid }).lean(),
      Licence.findOne({ tenantId: tid }).sort({ createdAt: -1 }).lean(),
      Pharmacist.findOne({ tenantId: tid }).sort({ isPrimary: -1, createdAt: -1 }).lean(),
    ]);

    return NextResponse.json({
      tenant,
      details,
      settings,
      licence,
      pharmacist,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "tenant:update");
    const body = onboardingStepSchema.parse(await req.json());
    await connectDB();
    const tid = toObjectId(ctx.activeTenantId);

    const tenantUpdate: Record<string, unknown> = {
      onboardingStep: body.step,
    };

    if (body.pharmacyType) {
      tenantUpdate.pharmacyType = body.pharmacyType;
    }

    if (body.slug) {
      const cleanSlug = slugifySubdomain(body.slug);
      const conflict = await Tenant.findOne({
        slug: cleanSlug,
        _id: { $ne: tid },
      }).lean();
      if (conflict) {
        throw new ApiError(409, "That subdomain is already taken.", "SLUG_TAKEN");
      }
      tenantUpdate.slug = cleanSlug;
      const baseDomain = (
        process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in"
      ).toLowerCase();
      await Domain.updateOne(
        { tenantId: tid, type: "subdomain" },
        {
          $set: {
            hostname: `${cleanSlug}.${baseDomain}`,
            status: "verified",
            isPrimary: true,
          },
        }
      );
    }

    if (body.details) {
      const allowedFields = [
        "pharmacyName",
        "legalBusinessName",
        "ownerName",
        "email",
        "phone",
        "whatsappNumber",
        "addressLine1",
        "addressLine2",
        "city",
        "district",
        "state",
        "pinCode",
        "googleMapsUrl",
        "googleMapsEmbedUrl",
        "description",
        "operatingHours",
        "hospitalName",
        "hospitalAddress",
        "hospitalRegistrationDetails",
        "hospitalDepartment",
        "hospitalComplianceFields",
      ];
      const safeDetails: Record<string, unknown> = {};
      for (const k of allowedFields) {
        if (k in body.details) safeDetails[k] = body.details[k];
      }
      if (Object.keys(safeDetails).length > 0) {
        await PharmacyDetails.updateOne(
          { tenantId: tid },
          { $set: safeDetails },
          { upsert: true }
        );
        if (typeof safeDetails.pharmacyName === "string" && safeDetails.pharmacyName.trim()) {
          tenantUpdate.name = safeDetails.pharmacyName.trim();
        }
      }
    }

    if (body.licence && body.licence.licenceNumber) {
      const lic = body.licence;
      await Licence.findOneAndUpdate(
        { tenantId: tid, licenceNumber: lic.licenceNumber },
        {
          $set: {
            licenceType: lic.licenceType || "Form 20 / 21 Retail",
            holderName: lic.holderName || "",
            issuingAuthority:
              lic.issuingAuthority ||
              "Food Safety and Drug Administration, Uttar Pradesh",
            issueDate: lic.issueDate ? new Date(lic.issueDate) : null,
            expiryDate: lic.expiryDate ? new Date(lic.expiryDate) : null,
            isPubliclyVisible: lic.isPubliclyVisible ?? true,
            verificationStatus: "pending_review",
          },
        },
        { upsert: true, new: true }
      );
    }

    if (body.pharmacist && body.pharmacist.registrationNumber) {
      const ph = body.pharmacist;
      await Pharmacist.findOneAndUpdate(
        { tenantId: tid, registrationNumber: ph.registrationNumber },
        {
          $set: {
            fullName: ph.fullName || "",
            pharmacyCouncil:
              ph.pharmacyCouncil || "Uttar Pradesh Pharmacy Council",
            publicDisplayConsent: Boolean(ph.publicDisplayConsent),
            consentRecordedAt: ph.publicDisplayConsent ? new Date() : null,
            verificationStatus: "pending_review",
            isPrimary: true,
          },
        },
        { upsert: true, new: true }
      );
    }

    if (body.settings) {
      await TenantSettings.updateOne(
        { tenantId: tid },
        { $set: body.settings },
        { upsert: true }
      );
    }

    if (body.completed) {
      tenantUpdate.onboardingCompleted = true;
      tenantUpdate.status = "active";
    }

    const updated = await Tenant.findByIdAndUpdate(
      tid,
      { $set: tenantUpdate },
      { new: true }
    ).lean();

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: body.completed ? "onboarding.completed" : "onboarding.saved",
      resource: "tenants",
      resourceId: ctx.activeTenantId,
      after: { step: body.step, completed: Boolean(body.completed) },
    });

    return NextResponse.json({ tenant: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
