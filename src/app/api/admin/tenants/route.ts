import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { hashPassword } from "@/lib/security/password";
import { generateOpaqueToken } from "@/lib/security/crypto";
import { slugifySubdomain } from "@/lib/utils";
import { addDomainToVercel } from "@/lib/vercel-domains";
import { recordAuditLog } from "@/lib/audit";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { BUILT_IN_TEMPLATES, PHARMACY_TYPES } from "@/lib/constants";
import {
  Domain,
  Licence,
  OnboardingInquiry,
  Pharmacist,
  PharmacyDetails,
  Subscription,
  Tenant,
  TenantSettings,
  TenantUser,
  User,
} from "@/models";

const createTenantSchema = z.object({
  pharmacyType: z.enum(PHARMACY_TYPES).default("retail"),
  pharmacyName: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(60).optional(),
  ownerName: z.string().trim().min(2).max(120),
  ownerEmail: z.string().trim().email().max(160).toLowerCase(),
  ownerPassword: z
    .string()
    .min(10, "Owner password must be at least 10 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Password must contain letters")
    .regex(/[0-9]/, "Password must contain numbers"),
  phone: z.string().trim().max(30).optional().default(""),
  whatsappNumber: z.string().trim().max(30).optional().default(""),
  city: z.string().trim().max(100).optional().default("Agra"),
  state: z.string().trim().max(100).optional().default("Uttar Pradesh"),
  planKey: z.enum(["basic", "standard", "premium"]).optional().default("basic"),
  inquiryId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const data = createTenantSchema.parse(await req.json());
    await connectDB();

    const baseSlug = slugifySubdomain(data.slug || data.pharmacyName);
    let slug = baseSlug;
    let suffix = 1;
    while (await Tenant.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    let owner = await User.findOne({ email: data.ownerEmail });
    if (owner?.isSuperAdmin) {
      throw new ApiError(
        400,
        "Cannot assign a Super Admin email as a pharmacy owner.",
        "INVALID_OWNER_EMAIL"
      );
    }
    if (!owner) {
      owner = await User.create({
        name: data.ownerName,
        email: data.ownerEmail,
        phone: data.phone,
        passwordHash: await hashPassword(data.ownerPassword),
        isSuperAdmin: false,
        status: "active",
        emailVerified: true,
      });
    }

    const inquiryDoc =
      data.inquiryId && isValidObjectId(data.inquiryId)
        ? await OnboardingInquiry.findById(toObjectId(data.inquiryId)).lean()
        : null;

    const chosenTemplateKey =
      inquiryDoc?.preferredTemplateKey &&
      BUILT_IN_TEMPLATES.some((t) => t.key === inquiryDoc.preferredTemplateKey)
        ? inquiryDoc.preferredTemplateKey
        : data.pharmacyType === "hospital"
        ? "apex-medcenter"
        : "mediheal-emerald";
    const tplDef = BUILT_IN_TEMPLATES.find((t) => t.key === chosenTemplateKey)!;

    const tenant = await Tenant.create({
      name: data.pharmacyName,
      slug,
      pharmacyType: data.pharmacyType,
      status: "active",
      onboardingStep: 5,
      onboardingCompleted: true,
      createdBy: toObjectId(ctx.userId),
    });

    const baseDomain = (process.env.PLATFORM_BASE_DOMAIN || "pharmacy.isomorphic.in").toLowerCase();
    const subdomainHostname = `${slug}.${baseDomain}`;
    const planPrices = { basic: 299, standard: 499, premium: 799 };

    await Promise.all([
      TenantUser.create({
        tenantId: tenant._id,
        userId: owner._id,
        role: "pharmacy_owner",
        status: "active",
        invitedBy: toObjectId(ctx.userId),
      }),
      PharmacyDetails.create({
        tenantId: tenant._id,
        pharmacyName: data.pharmacyName,
        legalBusinessName: inquiryDoc?.legalBusinessName || "",
        ownerName: data.ownerName,
        email: data.ownerEmail,
        phone: data.phone || inquiryDoc?.phone || "",
        whatsappNumber: data.whatsappNumber || inquiryDoc?.whatsappNumber || data.phone || "",
        addressLine1: inquiryDoc?.addressLine1 || "",
        city: data.city || inquiryDoc?.city || "",
        district: inquiryDoc?.district || data.city || "",
        state: data.state || inquiryDoc?.state || "Uttar Pradesh",
        pinCode: inquiryDoc?.pinCode || "",
        googleMapsUrl: inquiryDoc?.googleMapsUrl || "",
        description: inquiryDoc?.description || "",
        hospitalName: inquiryDoc?.hospitalName || "",
        hospitalDepartment: inquiryDoc?.hospitalDepartment || "",
        hospitalRegistrationDetails: inquiryDoc?.hospitalRegistrationDetails || "",
      }),
      TenantSettings.create({
        tenantId: tenant._id,
        templateKey: chosenTemplateKey,
        websiteTitle: data.pharmacyName,
        primaryColor: tplDef.defaultPrimaryColor,
        secondaryColor: tplDef.defaultSecondaryColor,
        fontFamily: tplDef.defaultFontFamily,
      }),
      inquiryDoc?.licenceNumber
        ? Licence.create({
            tenantId: tenant._id,
            licenceNumber: inquiryDoc.licenceNumber,
            licenceType: inquiryDoc.licenceType || "Form 20 / 21",
            holderName: inquiryDoc.licenceHolderName || data.ownerName,
            issuingAuthority:
              inquiryDoc.issuingAuthority ||
              "Food Safety and Drug Administration, Uttar Pradesh",
            verificationStatus: "pending_review",
            isPubliclyVisible: true,
          })
        : Promise.resolve(),
      inquiryDoc?.pharmacistName && inquiryDoc?.pharmacistRegNumber
        ? Pharmacist.create({
            tenantId: tenant._id,
            fullName: inquiryDoc.pharmacistName,
            registrationNumber: inquiryDoc.pharmacistRegNumber,
            pharmacyCouncil:
              inquiryDoc.pharmacistCouncil || "Uttar Pradesh Pharmacy Council",
            publicDisplayConsent: Boolean(inquiryDoc.publicDisplayConsent),
            consentRecordedAt: inquiryDoc.publicDisplayConsent ? new Date() : null,
            verificationStatus: "pending_review",
            isPrimary: true,
          })
        : Promise.resolve(),
      Domain.create({
        tenantId: tenant._id,
        hostname: subdomainHostname,
        type: "subdomain",
        status: "verified",
        isPrimary: true,
        verificationToken: generateOpaqueToken(16),
        sslStatus: "active",
        verifiedAt: new Date(),
      }),
      Subscription.create({
        tenantId: tenant._id,
        planKey: data.planKey,
        billingCycle: "monthly",
        status: "active",
        amountInr: planPrices[data.planKey],
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        provider: "manual",
      }),
      addDomainToVercel(subdomainHostname),
    ]);

    if (data.inquiryId && isValidObjectId(data.inquiryId)) {
      await OnboardingInquiry.updateOne(
        { _id: toObjectId(data.inquiryId) },
        { $set: { status: "onboarded", tenantId: tenant._id } }
      );
    }

    await recordAuditLog({
      tenantId: String(tenant._id),
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "admin.tenant_onboard",
      resource: "tenants",
      resourceId: String(tenant._id),
      after: { slug, pharmacyType: data.pharmacyType, ownerEmail: owner.email },
      severity: "security",
    });

    return NextResponse.json(
      {
        tenant: {
          id: String(tenant._id),
          name: tenant.name,
          slug: tenant.slug,
          hostname: subdomainHostname,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
