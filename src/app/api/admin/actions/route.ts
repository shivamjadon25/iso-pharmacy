import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { generateOpaqueToken } from "@/lib/security/crypto";
import { getTenantPlan } from "@/lib/services/plan-guard";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { addDomainToVercel, removeDomainFromVercel } from "@/lib/vercel-domains";
import {
  ComplianceRequirement,
  Domain,
  Licence,
  Pharmacist,
  Subscription,
  SubscriptionPlan,
  SupportTicket,
  Tenant,
} from "@/models";
import { verificationDecisionSchema } from "@/lib/validators";

const tenantStatusSchema = z.object({
  tenantId: z.string(),
  status: z.enum(["active", "suspended", "onboarding", "archived"]),
  reason: z.string().max(300).optional(),
});

const domainVerifySchema = z.object({
  domainId: z.string(),
  status: z.enum(["pending", "verified", "failed", "disabled"]),
});

const domainCreateAdminSchema = z.object({
  tenantId: z.string(),
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/,
      "Enter a valid domain name (e.g., sharmamedical.in)"
    ),
  type: z.enum(["custom", "subdomain"]).optional().default("custom"),
  status: z.enum(["pending", "verified"]).optional().default("pending"),
  isPrimary: z.boolean().optional().default(false),
});

const domainUpdateAdminSchema = z.object({
  domainId: z.string(),
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/,
      "Enter a valid domain name"
    )
    .optional(),
  status: z.enum(["pending", "verified", "failed", "disabled"]).optional(),
  isPrimary: z.boolean().optional(),
});

const domainDeleteAdminSchema = z.object({
  domainId: z.string(),
});

const planUpdateSchema = z.object({
  planId: z.string(),
  name: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(300).optional(),
  badge: z.string().trim().max(40).optional(),
  isFeatured: z.boolean().optional(),
  monthlyPriceInr: z.number().min(0).optional(),
  annualPriceInr: z.number().min(0).optional(),
  medicineLimit: z.number().int().min(1).optional(),
  staffLimit: z.number().int().min(1).optional(),
  customDomainAllowed: z.boolean().optional(),
  features: z.array(z.string().trim().min(1).max(160)).max(20).optional(),
  isActive: z.boolean().optional(),
});

const complianceUpdateSchema = z.object({
  requirementId: z.string(),
  enabled: z.boolean().optional(),
  isRequired: z.boolean().optional(),
  isPublicDisplay: z.boolean().optional(),
  requiresOfficialConfirmation: z.boolean().optional(),
  description: z.string().max(500).optional(),
});

const ticketReplySchema = z.object({
  ticketId: z.string(),
  status: z.enum(["open", "in_progress", "resolved", "closed"]),
  adminReply: z.string().max(2000).optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireSuperAdmin(req);
    const body = await req.json();
    const action = body?.action as string;
    await connectDB();

    if (action === "tenant_status") {
      const data = tenantStatusSchema.parse(body);
      if (!isValidObjectId(data.tenantId)) throw new ApiError(400, "Invalid tenant ID");
      const tenant = await Tenant.findByIdAndUpdate(
        toObjectId(data.tenantId),
        {
          $set: {
            status: data.status,
            suspendedReason: data.status === "suspended" ? (data.reason || "Admin action") : null,
            suspendedAt: data.status === "suspended" ? new Date() : null,
          },
        },
        { new: true }
      ).lean();
      if (!tenant) throw new ApiError(404, "Tenant not found");
      await recordAuditLog({
        tenantId: data.tenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: `admin.tenant_${data.status}`,
        resource: "tenants",
        resourceId: data.tenantId,
        after: { status: data.status, reason: data.reason },
        severity: "security",
      });
      return NextResponse.json({ tenant });
    }

    if (action === "verify_decision") {
      const data = verificationDecisionSchema.parse(body);
      if (!isValidObjectId(data.resourceId)) throw new ApiError(400, "Invalid resource ID");
      const model = data.resourceType === "licence" ? Licence : Pharmacist;
      const updated = await (model as typeof Licence)
        .findByIdAndUpdate(
          toObjectId(data.resourceId),
          {
            $set: {
              verificationStatus: data.status,
              verificationNotes: data.notes,
              verifiedBy: toObjectId(ctx.userId),
              verifiedAt: new Date(),
            },
          },
          { new: true }
        )
        .lean();
      if (!updated) throw new ApiError(404, "Record not found");

      await recordAuditLog({
        tenantId: String(updated.tenantId),
        userId: ctx.userId,
        userEmail: ctx.email,
        action: `admin.verify_${data.resourceType}`,
        resource: data.resourceType === "licence" ? "licences" : "pharmacists",
        resourceId: data.resourceId,
        after: { status: data.status, notes: data.notes },
      });

      await createNotification({
        tenantId: String(updated.tenantId),
        event: "verification_update",
        title: `${data.resourceType === "licence" ? "Licence" : "Pharmacist"} verification updated`,
        message: `Status changed to ${data.status.replace(/_/g, " ")}. Note: Platform verification is not government approval.`,
      });

      return NextResponse.json({ record: updated });
    }

    if (action === "domain_create") {
      const data = domainCreateAdminSchema.parse(body);
      if (!isValidObjectId(data.tenantId)) throw new ApiError(400, "Invalid tenant ID");
      const tid = toObjectId(data.tenantId);
      const exists = await Tenant.exists({ _id: tid });
      if (!exists) throw new ApiError(404, "Pharmacy not found");

      if (data.type === "custom") {
        const plan = await getTenantPlan(data.tenantId);
        if (!plan.customDomainAllowed) {
          throw new ApiError(
            403,
            `Custom domains are not included in the ${plan.name} plan. Upgrade this pharmacy to Standard or Hospital Pharmacy first.`,
            "PLAN_UPGRADE_REQUIRED"
          );
        }
      }

      if (data.isPrimary) {
        await Domain.updateMany({ tenantId: tid }, { $set: { isPrimary: false } });
      }

      const domain = await Domain.create({
        tenantId: tid,
        hostname: data.hostname,
        type: data.type,
        status: data.status,
        isPrimary: data.isPrimary,
        verificationToken: `isomorphic-verify=${generateOpaqueToken(16)}`,
        sslStatus: data.status === "verified" ? "active" : "pending",
        verifiedAt: data.status === "verified" ? new Date() : null,
      });

      await addDomainToVercel(domain.hostname);

      await recordAuditLog({
        tenantId: data.tenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "admin.domain_create",
        resource: "domains",
        resourceId: String(domain._id),
        after: { hostname: domain.hostname, type: domain.type, status: domain.status },
        severity: "security",
      });
      return NextResponse.json({ domain }, { status: 201 });
    }

    if (action === "domain_update") {
      const data = domainUpdateAdminSchema.parse(body);
      if (!isValidObjectId(data.domainId)) throw new ApiError(400, "Invalid domain ID");
      const existing = await Domain.findById(toObjectId(data.domainId));
      if (!existing) throw new ApiError(404, "Domain not found");

      if (data.isPrimary === true) {
        await Domain.updateMany(
          { tenantId: existing.tenantId, _id: { $ne: existing._id } },
          { $set: { isPrimary: false } }
        );
      }

      const updates: Record<string, unknown> = {};
      if (data.hostname !== undefined) updates.hostname = data.hostname;
      if (data.isPrimary !== undefined) updates.isPrimary = data.isPrimary;
      if (data.status !== undefined) {
        updates.status = data.status;
        updates.sslStatus = data.status === "verified" ? "active" : "pending";
        updates.verifiedAt = data.status === "verified" ? new Date() : null;
        updates.lastCheckedAt = new Date();
      }

      const updated = await Domain.findByIdAndUpdate(
        existing._id,
        { $set: updates },
        { new: true }
      ).lean();

      // Sync tenant slug if editing a platform subdomain
      const baseDomain = (process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in").toLowerCase();
      if (
        existing.type === "subdomain" &&
        data.hostname &&
        data.hostname.endsWith(`.${baseDomain}`)
      ) {
        const nextSlug = data.hostname.slice(0, -(baseDomain.length + 1));
        if (nextSlug && !nextSlug.includes(".")) {
          await Tenant.updateOne(
            { _id: existing.tenantId },
            { $set: { slug: nextSlug } }
          );
        }
      }

      await recordAuditLog({
        tenantId: String(existing.tenantId),
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "admin.domain_update",
        resource: "domains",
        resourceId: data.domainId,
        before: { hostname: existing.hostname, status: existing.status, isPrimary: existing.isPrimary },
        after: updates,
        severity: "security",
      });
      return NextResponse.json({ domain: updated });
    }

    if (action === "domain_delete") {
      const data = domainDeleteAdminSchema.parse(body);
      if (!isValidObjectId(data.domainId)) throw new ApiError(400, "Invalid domain ID");
      const deleted = await Domain.findByIdAndDelete(toObjectId(data.domainId)).lean();
      if (!deleted) throw new ApiError(404, "Domain not found");
      await removeDomainFromVercel(deleted.hostname);
      await recordAuditLog({
        tenantId: String(deleted.tenantId),
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "admin.domain_delete",
        resource: "domains",
        resourceId: data.domainId,
        before: { hostname: deleted.hostname },
        severity: "security",
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "domain_status") {
      const data = domainVerifySchema.parse(body);
      if (!isValidObjectId(data.domainId)) throw new ApiError(400, "Invalid domain ID");
      const domain = await Domain.findByIdAndUpdate(
        toObjectId(data.domainId),
        {
          $set: {
            status: data.status,
            sslStatus: data.status === "verified" ? "active" : "pending",
            verifiedAt: data.status === "verified" ? new Date() : null,
            lastCheckedAt: new Date(),
          },
        },
        { new: true }
      ).lean();
      if (!domain) throw new ApiError(404, "Domain not found");
      await recordAuditLog({
        tenantId: String(domain.tenantId),
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "admin.domain_status",
        resource: "domains",
        resourceId: data.domainId,
        after: { hostname: domain.hostname, status: data.status },
        severity: "security",
      });
      return NextResponse.json({ domain });
    }

    if (action === "tenant_change_plan") {
      const parsed = z
        .object({
          tenantId: z.string(),
          planKey: z.enum(["basic", "standard", "premium"]),
          billingCycle: z.enum(["monthly", "annual"]).optional().default("monthly"),
          startDate: z.string().optional(),
        })
        .parse(body);
      if (!isValidObjectId(parsed.tenantId)) {
        throw new ApiError(400, "Invalid tenant ID");
      }
      const tid = toObjectId(parsed.tenantId);
      const planDoc = await SubscriptionPlan.findOne({ key: parsed.planKey }).lean();
      if (!planDoc) {
        throw new ApiError(404, "Subscription plan not found");
      }
      const parsedStart = parsed.startDate ? new Date(parsed.startDate) : new Date();
      const start = Number.isNaN(parsedStart.getTime()) ? new Date() : parsedStart;
      const periodEnd = new Date(
        start.getTime() +
          (parsed.billingCycle === "annual" ? 365 : 30) * 24 * 60 * 60 * 1000
      );
      const isAlreadyExpired = periodEnd.getTime() < Date.now();
      const sub = await Subscription.findOneAndUpdate(
        { tenantId: tid },
        {
          $set: {
            planId: planDoc._id,
            planKey: parsed.planKey,
            billingCycle: parsed.billingCycle,
            amountInr:
              parsed.billingCycle === "annual"
                ? planDoc.annualPriceInr
                : planDoc.monthlyPriceInr,
            status: isAlreadyExpired ? "expired" : "active",
            currentPeriodStart: start,
            currentPeriodEnd: periodEnd,
          },
        },
        { new: true, upsert: true }
      ).lean();

      await recordAuditLog({
        tenantId: parsed.tenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "admin.tenant_change_plan",
        resource: "subscriptions",
        resourceId: String(sub?._id || ""),
        after: {
          planKey: parsed.planKey,
          billingCycle: parsed.billingCycle,
          startDate: start.toISOString(),
          endDate: periodEnd.toISOString(),
        },
      });
      return NextResponse.json({ subscription: sub });
    }

    if (action === "tenant_renew_plan") {
      const parsed = z
        .object({
          tenantId: z.string(),
          billingCycle: z.enum(["monthly", "annual"]),
        })
        .parse(body);
      if (!isValidObjectId(parsed.tenantId)) {
        throw new ApiError(400, "Invalid tenant ID");
      }
      const tid = toObjectId(parsed.tenantId);
      const existingSub = await Subscription.findOne({ tenantId: tid }).sort({ createdAt: -1 }).lean();
      const planKey = existingSub?.planKey || "basic";
      const planDoc = await SubscriptionPlan.findOne({ key: planKey }).lean();

      const now = new Date();
      // If still active and expiring in the future, extend from current expiry; otherwise restart from today
      const currentEnd = existingSub?.currentPeriodEnd ? new Date(existingSub.currentPeriodEnd) : null;
      const baseStart =
        currentEnd && currentEnd.getTime() > now.getTime() ? currentEnd : now;
      const newEnd = new Date(
        baseStart.getTime() +
          (parsed.billingCycle === "annual" ? 365 : 30) * 24 * 60 * 60 * 1000
      );

      const sub = await Subscription.findOneAndUpdate(
        { tenantId: tid },
        {
          $set: {
            planId: planDoc?._id,
            planKey,
            billingCycle: parsed.billingCycle,
            amountInr:
              parsed.billingCycle === "annual"
                ? planDoc?.annualPriceInr ?? 0
                : planDoc?.monthlyPriceInr ?? 0,
            status: "active",
            currentPeriodStart: currentEnd && currentEnd.getTime() > now.getTime()
              ? existingSub?.currentPeriodStart || now
              : now,
            currentPeriodEnd: newEnd,
          },
        },
        { new: true, upsert: true }
      ).lean();

      await recordAuditLog({
        tenantId: parsed.tenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "admin.tenant_renew_plan",
        resource: "subscriptions",
        resourceId: String(sub?._id || ""),
        after: { planKey, billingCycle: parsed.billingCycle, newEnd: newEnd.toISOString() },
      });
      return NextResponse.json({ subscription: sub });
    }

    if (action === "update_plan") {
      const data = planUpdateSchema.parse(body);
      if (!isValidObjectId(data.planId)) throw new ApiError(400, "Invalid plan ID");
      const { planId, ...updates } = data;
      const plan = await SubscriptionPlan.findByIdAndUpdate(
        toObjectId(planId),
        { $set: updates },
        { new: true }
      ).lean();
      if (!plan) throw new ApiError(404, "Plan not found");
      return NextResponse.json({ plan });
    }

    if (action === "update_compliance") {
      const data = complianceUpdateSchema.parse(body);
      if (!isValidObjectId(data.requirementId)) throw new ApiError(400, "Invalid requirement ID");
      const { requirementId, ...updates } = data;
      const reqDoc = await ComplianceRequirement.findByIdAndUpdate(
        toObjectId(requirementId),
        { $set: updates },
        { new: true }
      ).lean();
      if (!reqDoc) throw new ApiError(404, "Requirement not found");
      return NextResponse.json({ requirement: reqDoc });
    }

    if (action === "reply_ticket") {
      const data = ticketReplySchema.parse(body);
      if (!isValidObjectId(data.ticketId)) throw new ApiError(400, "Invalid ticket ID");
      const ticket = await SupportTicket.findByIdAndUpdate(
        toObjectId(data.ticketId),
        {
          $set: {
            status: data.status,
            adminReply: data.adminReply || "",
            resolvedAt: data.status === "resolved" ? new Date() : null,
          },
        },
        { new: true }
      ).lean();
      if (!ticket) throw new ApiError(404, "Ticket not found");
      return NextResponse.json({ ticket });
    }

    throw new ApiError(400, "Unsupported admin action", "INVALID_ACTION");
  } catch (err) {
    return handleApiError(err);
  }
}
