import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { SiteOffer } from "@/models";

const offerSchema = z.object({
  title: z.string().trim().min(2).max(160),
  badgeText: z.string().trim().max(40).optional().default("Limited Offer"),
  description: z.string().trim().max(300).optional().default(""),
  validUntil: z.string().trim().max(60).optional().default(""),
  ctaLabel: z.string().trim().max(40).optional().default("Claim Offer"),
  ctaHref: z.string().trim().max(200).optional().default("/register"),
  showOnLanding: z.boolean().optional().default(true),
  showOnPricing: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin(req);
    await connectDB();
    const offers = await SiteOffer.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      offers: offers.map((o) => ({ ...o, _id: String(o._id) })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await requireSuperAdmin(req);
    const data = offerSchema.parse(await req.json());
    await connectDB();
    const offer = await SiteOffer.create(data);
    return NextResponse.json({ offer: { ...offer.toObject(), _id: String(offer._id) } }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await requireSuperAdmin(req);
    const body = await req.json();
    const parsed = offerSchema.partial().extend({ offerId: z.string() }).parse(body);
    if (!isValidObjectId(parsed.offerId)) {
      throw new ApiError(400, "Invalid offer ID", "INVALID_ID");
    }
    const { offerId, ...updates } = parsed;
    await connectDB();
    const offer = await SiteOffer.findByIdAndUpdate(
      toObjectId(offerId),
      { $set: updates },
      { new: true }
    ).lean();
    if (!offer) throw new ApiError(404, "Offer not found", "NOT_FOUND");
    return NextResponse.json({ offer: { ...offer, _id: String(offer._id) } });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await requireSuperAdmin(req);
    const offerId = req.nextUrl.searchParams.get("offerId") || "";
    if (!isValidObjectId(offerId)) {
      throw new ApiError(400, "Invalid offer ID", "INVALID_ID");
    }
    await connectDB();
    await SiteOffer.deleteOne({ _id: toObjectId(offerId) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
