import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { SiteOffer } from "@/models";

export const dynamic = "force-dynamic";

export const DEFAULT_OFFER = {
  _id: "default-march-31",
  title: "First 3 Months Free on All Yearly Plans",
  badgeText: "Limited Time Offer",
  description: "Register on any yearly pharmacy website plan before the deadline and get your first 3 months completely free.",
  validUntil: "31 March 2027",
  ctaLabel: "Claim Offer",
  ctaHref: "/register",
  showOnLanding: true,
  showOnPricing: true,
  isActive: true,
};

export async function GET() {
  try {
    await connectDB();
    const offers = await SiteOffer.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (offers.length === 0) {
      return NextResponse.json({ offers: [DEFAULT_OFFER] });
    }
    return NextResponse.json({
      offers: offers.map((o) => ({
        ...o,
        _id: String(o._id),
      })),
    });
  } catch {
    return NextResponse.json({ offers: [DEFAULT_OFFER] });
  }
}
