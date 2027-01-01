import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { DEFAULT_PLAN_DEFINITIONS } from "@/lib/constants";
import { SubscriptionPlan } from "@/models";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const docs = await SubscriptionPlan.find({ isActive: true })
      .sort({ monthlyPriceInr: 1 })
      .lean();

    if (docs.length === 0) {
      return NextResponse.json({ plans: DEFAULT_PLAN_DEFINITIONS });
    }

    return NextResponse.json({
      plans: docs.map((p) => ({
        key: p.key,
        name: p.name,
        badge: p.badge || "",
        isFeatured: Boolean(p.isFeatured),
        description: p.description || "",
        monthlyPriceInr: p.monthlyPriceInr,
        annualPriceInr: p.annualPriceInr,
        medicineLimit: p.medicineLimit,
        staffLimit: p.staffLimit,
        customDomainAllowed: Boolean(p.customDomainAllowed),
        features: Array.isArray(p.features) ? p.features : [],
      })),
    });
  } catch {
    return NextResponse.json({ plans: DEFAULT_PLAN_DEFINITIONS });
  }
}
