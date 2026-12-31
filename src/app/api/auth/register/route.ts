import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { hashPassword } from "@/lib/security/password";
import { generateOpaqueToken } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  ApiError,
  getClientIp,
  handleApiError,
  verifySameOrigin,
} from "@/lib/security/http";
import { registerSchema } from "@/lib/validators";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { addDomainToVercel } from "@/lib/vercel-domains";
import { slugifySubdomain } from "@/lib/utils";
import {
  Domain,
  PharmacyDetails,
  Subscription,
  Tenant,
  TenantSettings,
  TenantUser,
  User,
} from "@/models";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ip = getClientIp(req);
    const rl = checkRateLimit(`register:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      throw new ApiError(429, "Too many registration attempts. Please try again later.", "RATE_LIMITED");
    }

    const body = await req.json();
    const data = registerSchema.parse(body);

    await connectDB();

    const existingUser = await User.findOne({ email: data.email }).lean();
    if (existingUser) {
      throw new ApiError(409, "An account with this email already exists.", "EMAIL_EXISTS");
    }

    // Generate unique subdomain slug
    const baseSlug = slugifySubdomain(data.pharmacyName);
    let slug = baseSlug;
    let suffix = 1;
    while (await Tenant.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const passwordHash = await hashPassword(data.password);
    const user = await User.create({
      name: data.name,
      email: data.email,
      phone: data.phone || "",
      passwordHash,
      isSuperAdmin: false,
      status: "active",
      emailVerified: false,
    });

    const defaultTemplate =
      data.pharmacyType === "hospital" ? "hospital-professional" : "modern-pharmacy";
    const defaultPrimary = data.pharmacyType === "hospital" ? "#1d4ed8" : "#047857";
    const defaultSecondary = data.pharmacyType === "hospital" ? "#1e3a8a" : "#065f46";

    const tenant = await Tenant.create({
      name: data.pharmacyName,
      slug,
      pharmacyType: data.pharmacyType,
      status: "onboarding",
      onboardingStep: 1,
      onboardingCompleted: false,
      createdBy: user._id,
    });

    const baseDomain = (process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in").toLowerCase();
    const subdomainHostname = `${slug}.${baseDomain}`;

    await Promise.all([
      TenantUser.create({
        tenantId: tenant._id,
        userId: user._id,
        role: "pharmacy_owner",
        status: "active",
      }),
      PharmacyDetails.create({
        tenantId: tenant._id,
        pharmacyName: data.pharmacyName,
        ownerName: data.name,
        email: data.email,
        phone: data.phone || "",
      }),
      TenantSettings.create({
        tenantId: tenant._id,
        templateKey: defaultTemplate,
        websiteTitle: data.pharmacyName,
        primaryColor: defaultPrimary,
        secondaryColor: defaultSecondary,
      }),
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
      addDomainToVercel(subdomainHostname),
      Subscription.create({
        tenantId: tenant._id,
        planKey: "basic",
        billingCycle: "monthly",
        status: "trialing",
        amountInr: 299,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        provider: "manual",
      }),
    ]);

    const session = await createSession({
      user,
      activeTenantId: String(tenant._id),
      mfaVerified: true,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || "",
    });

    await recordAuditLog({
      tenantId: String(tenant._id),
      userId: String(user._id),
      userEmail: user.email,
      action: "auth.register",
      resource: "tenants",
      resourceId: String(tenant._id),
      after: { slug, pharmacyType: data.pharmacyType },
      ipAddress: ip,
    });

    await createNotification({
      tenantId: String(tenant._id),
      userId: String(user._id),
      event: "account_created",
      title: "Welcome to IsoPharmacy",
      message: `Complete your ${data.pharmacyType === "hospital" ? "Hospital Pharmacy" : "Retail Medical Shop"} setup to publish your website.`,
      emailTo: user.email,
    });

    const res = NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          isSuperAdmin: user.isSuperAdmin,
        },
        tenant: {
          id: String(tenant._id),
          name: tenant.name,
          slug: tenant.slug,
          pharmacyType: tenant.pharmacyType,
          status: tenant.status,
          onboardingStep: tenant.onboardingStep,
        },
      },
      { status: 201 }
    );
    setSessionCookie(res, session.rawToken, session.expiresAt);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
