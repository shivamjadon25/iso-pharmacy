import { DEFAULT_PLAN_DEFINITIONS } from "@/lib/constants";
import { toObjectId } from "@/lib/db";
import { Subscription, SubscriptionPlan } from "@/models";

export interface ResolvedTenantPlan {
  subscriptionId: string | null;
  planKey: string;
  name: string;
  badge: string;
  billingCycle: "monthly" | "annual";
  status: string;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  daysRemaining: number | null;
  isExpired: boolean;
  monthlyPriceInr: number;
  annualPriceInr: number;
  medicineLimit: number;
  staffLimit: number;
  customDomainAllowed: boolean;
  excelAllowed: boolean;
  rollbackAllowed: boolean;
  hospitalDisclosuresAllowed: boolean;
  allowedTemplateKeys: string[];
}

export function getPlanCapabilitiesByKey(planKey: string) {
  const key = planKey.toLowerCase();
  const isBasic = key === "basic";
  const isHospital = key === "premium" || key === "hospital";
  return {
    // Excel upload & weekly reminders are now included in ALL plans (including Basic)
    excelAllowed: true,
    rollbackAllowed: !isBasic,
    hospitalDisclosuresAllowed: isHospital,
  };
}

export async function getTenantPlan(tenantId: string): Promise<ResolvedTenantPlan> {
  const tid = toObjectId(tenantId);
  const sub = await Subscription.findOne({ tenantId: tid })
    .sort({ createdAt: -1 })
    .lean();

  const planKey = sub?.planKey || "basic";
  const dbPlan = await SubscriptionPlan.findOne({ key: planKey }).lean();
  const fallback =
    DEFAULT_PLAN_DEFINITIONS.find((p) => p.key === planKey) ||
    DEFAULT_PLAN_DEFINITIONS[0];

  const caps = getPlanCapabilitiesByKey(planKey);
  const now = Date.now();
  const start = sub?.currentPeriodStart ? new Date(sub.currentPeriodStart) : null;
  const end = sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd) : null;
  const isExpired = end ? end.getTime() < now : false;
  const daysRemaining = end
    ? Math.ceil((end.getTime() - now) / (1000 * 60 * 60 * 24))
    : null;

  let effectiveStatus = sub?.status || "active";
  if (isExpired && effectiveStatus === "active" && sub?._id) {
    effectiveStatus = "expired";
    await Subscription.updateOne({ _id: sub._id }, { $set: { status: "expired" } });
  }

  return {
    subscriptionId: sub ? String(sub._id) : null,
    planKey,
    name: dbPlan?.name || fallback.name,
    badge: dbPlan?.badge || fallback.badge || "",
    billingCycle: sub?.billingCycle === "annual" ? "annual" : "monthly",
    status: effectiveStatus,
    currentPeriodStart: start ? start.toISOString() : null,
    currentPeriodEnd: end ? end.toISOString() : null,
    daysRemaining,
    isExpired,
    monthlyPriceInr: dbPlan?.monthlyPriceInr ?? fallback.monthlyPriceInr,
    annualPriceInr: dbPlan?.annualPriceInr ?? fallback.annualPriceInr,
    medicineLimit: dbPlan?.medicineLimit ?? fallback.medicineLimit,
    staffLimit: dbPlan?.staffLimit ?? fallback.staffLimit,
    customDomainAllowed:
      dbPlan?.customDomainAllowed ?? fallback.customDomainAllowed,
    excelAllowed: caps.excelAllowed,
    rollbackAllowed: caps.rollbackAllowed,
    hospitalDisclosuresAllowed: caps.hospitalDisclosuresAllowed,
    allowedTemplateKeys:
      dbPlan?.allowedTemplateKeys && dbPlan.allowedTemplateKeys.length > 0
        ? dbPlan.allowedTemplateKeys
        : [...fallback.allowedTemplateKeys],
  };
}
