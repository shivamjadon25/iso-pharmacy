import { HomePageClient } from "@/components/landing/HomePageClient";
import type { PublicPlanItem } from "@/components/landing/PricingSection";
import { connectDB } from "@/lib/db";
import { DEFAULT_PLAN_DEFINITIONS } from "@/lib/constants";
import { SubscriptionPlan, SiteOffer } from "@/models";
import { DEFAULT_OFFER } from "@/app/api/public/offers/route";

export const dynamic = "force-dynamic";

async function loadPublicOffers() {
  try {
    await connectDB();
    const docs = await SiteOffer.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (docs.length === 0) return [DEFAULT_OFFER];
    return docs.map((o) => ({
      _id: String(o._id),
      title: o.title,
      badgeText: o.badgeText || "Offer",
      description: o.description || "",
      validUntil: o.validUntil || "",
      ctaLabel: o.ctaLabel || "Claim Offer",
      ctaHref: o.ctaHref || "/register",
      showOnLanding: o.showOnLanding !== false,
      showOnPricing: o.showOnPricing !== false,
    }));
  } catch {
    return [DEFAULT_OFFER];
  }
}

async function loadPublicPlans(): Promise<readonly PublicPlanItem[]> {
  try {
    await connectDB();
    const docs = await SubscriptionPlan.find({ isActive: true })
      .sort({ monthlyPriceInr: 1 })
      .lean();
    if (docs.length === 0) return DEFAULT_PLAN_DEFINITIONS;
    return docs.map((p) => ({
      key: p.key,
      name: p.name,
      badge: p.badge || "",
      isFeatured: Boolean(p.isFeatured),
      description: p.description || "",
      monthlyPriceInr: p.monthlyPriceInr,
      annualPriceInr: p.annualPriceInr,
      features: Array.isArray(p.features) ? p.features : [],
    }));
  } catch {
    return DEFAULT_PLAN_DEFINITIONS;
  }
}

export default async function HomePage() {
  const [livePlans, liveOffers] = await Promise.all([
    loadPublicPlans(),
    loadPublicOffers(),
  ]);

  return <HomePageClient plans={livePlans} offers={liveOffers} />;
}
