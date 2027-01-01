import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { handleApiError } from "@/lib/security/http";
import {
  AuditLog,
  ComplianceRequirement,
  Domain,
  Licence,
  OnboardingInquiry,
  Pharmacist,
  StockPublication,
  Subscription,
  SubscriptionPlan,
  SupportTicket,
  Template,
  Tenant,
} from "@/models";

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin(req);
    await connectDB();

    const [
      totalTenants,
      activeTenants,
      onboardingTenants,
      suspendedTenants,
      pendingLicences,
      pendingPharmacists,
      openTickets,
      newInquiries,
      totalPublications,
      tenants,
      licencesQueue,
      pharmacistsQueue,
      domains,
      plans,
      templates,
      complianceRequirements,
      subscriptions,
      tickets,
      auditLogs,
    ] = await Promise.all([
      Tenant.countDocuments({}),
      Tenant.countDocuments({ status: "active" }),
      Tenant.countDocuments({ status: "onboarding" }),
      Tenant.countDocuments({ status: "suspended" }),
      Licence.countDocuments({ verificationStatus: "pending_review" }),
      Pharmacist.countDocuments({ verificationStatus: "pending_review" }),
      SupportTicket.countDocuments({ status: { $in: ["open", "in_progress"] } }),
      OnboardingInquiry.countDocuments({ status: "new" }),
      StockPublication.countDocuments({}),
      Tenant.find({}).sort({ createdAt: -1 }).limit(100).lean(),
      Licence.find({})
        .populate("tenantId", "name slug pharmacyType")
        .sort({ updatedAt: -1 })
        .limit(50)
        .lean(),
      Pharmacist.find({})
        .populate("tenantId", "name slug pharmacyType")
        .sort({ updatedAt: -1 })
        .limit(50)
        .lean(),
      Domain.find({})
        .populate("tenantId", "name slug")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      SubscriptionPlan.find({}).sort({ monthlyPriceInr: 1 }).lean(),
      Template.find({}).sort({ sortOrder: 1 }).lean(),
      ComplianceRequirement.find({}).sort({ sortOrder: 1 }).lean(),
      Subscription.find({})
        .populate("tenantId", "name slug")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
      SupportTicket.find({})
        .populate("tenantId", "name slug")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      AuditLog.find({}).sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    // Attach active subscription/plan info to every tenant row for bifurcation & badges
    const planByKey = new Map(plans.map((p) => [p.key, p]));
    const subByTenantId = new Map<string, (typeof subscriptions)[number]>();
    for (const s of subscriptions) {
      const tid = s.tenantId && typeof s.tenantId === "object" && "_id" in s.tenantId
        ? String((s.tenantId as { _id: unknown })._id)
        : String(s.tenantId || "");
      if (tid && !subByTenantId.has(tid)) {
        subByTenantId.set(tid, s);
      }
    }

    const planBreakdown = { basic: 0, standard: 0, premium: 0 };
    const nowMs = Date.now();
    const expiredSubIds: unknown[] = [];

    const enrichedTenants = tenants.map((t) => {
      const sub = subByTenantId.get(String(t._id));
      const planKey = sub?.planKey || "basic";
      if (planKey === "standard") planBreakdown.standard += 1;
      else if (planKey === "premium") planBreakdown.premium += 1;
      else planBreakdown.basic += 1;

      const planDoc = planByKey.get(planKey);
      const start = sub?.currentPeriodStart ? new Date(sub.currentPeriodStart) : null;
      const end = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd) : null;
      const isPlanExpired = end ? end.getTime() < nowMs : false;
      const daysRemaining = end
        ? Math.ceil((end.getTime() - nowMs) / (1000 * 60 * 60 * 24))
        : null;

      let subscriptionStatus = sub?.status || "active";
      if (isPlanExpired && subscriptionStatus === "active" && sub?._id) {
        subscriptionStatus = "expired";
        expiredSubIds.push(sub._id);
      }

      return {
        ...t,
        planKey,
        planName:
          planDoc?.name ||
          (planKey === "standard"
            ? "Standard"
            : planKey === "premium"
            ? "Hospital Pharmacy"
            : "Basic"),
        planBadge: planDoc?.badge || "",
        billingCycle: sub?.billingCycle === "annual" ? "annual" : "monthly",
        subscriptionStatus,
        planStartDate: start ? start.toISOString() : null,
        planEndDate: end ? end.toISOString() : null,
        daysRemaining,
        isPlanExpired,
      };
    });

    if (expiredSubIds.length > 0) {
      await Subscription.updateMany(
        { _id: { $in: expiredSubIds } },
        { $set: { status: "expired" } }
      );
    }

    return NextResponse.json({
      stats: {
        totalTenants,
        activeTenants,
        onboardingTenants,
        suspendedTenants,
        pendingVerifications: pendingLicences + pendingPharmacists,
        openTickets,
        newInquiries,
        totalPublications,
        planBreakdown,
      },
      tenants: enrichedTenants,
      licencesQueue,
      pharmacistsQueue,
      domains,
      plans,
      templates,
      complianceRequirements,
      subscriptions,
      tickets,
      auditLogs,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
