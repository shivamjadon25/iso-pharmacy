import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/tenant/context";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { OnboardingInquiry } from "@/models";

const patchInquirySchema = z.object({
  inquiryId: z.string(),
  status: z.enum(["new", "contacted", "onboarded", "archived"]).optional(),
  adminNotes: z.string().max(1000).optional(),
  pharmacyType: z.enum(["retail", "hospital"]).optional(),
  pharmacyName: z.string().trim().min(1).max(160).optional(),
  legalBusinessName: z.string().trim().max(160).optional(),
  ownerName: z.string().trim().max(120).optional(),
  email: z.string().trim().email().max(160).toLowerCase().optional(),
  phone: z.string().trim().max(30).optional(),
  whatsappNumber: z.string().trim().max(30).optional(),
  addressLine1: z.string().trim().max(240).optional(),
  city: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pinCode: z.string().trim().max(20).optional(),
  googleMapsUrl: z.string().trim().max(500).optional(),
  operatingHoursSummary: z.string().trim().max(240).optional(),
  description: z.string().trim().max(1500).optional(),
  preferredSubdomain: z.string().trim().max(60).optional(),
  preferredTemplateKey: z.string().trim().max(80).optional(),
  licenceNumber: z.string().trim().max(100).optional(),
  licenceType: z.string().trim().max(100).optional(),
  licenceHolderName: z.string().trim().max(160).optional(),
  pharmacistName: z.string().trim().max(160).optional(),
  pharmacistRegNumber: z.string().trim().max(100).optional(),
  publicDisplayConsent: z.boolean().optional(),
  hospitalName: z.string().trim().max(200).optional(),
  hospitalDepartment: z.string().trim().max(160).optional(),
  hospitalRegistrationDetails: z.string().trim().max(160).optional(),
  message: z.string().trim().max(1500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin(req);
    await connectDB();

    const inquiries = await OnboardingInquiry.find({})
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return NextResponse.json({
      inquiries: inquiries.map((i) => ({
        ...i,
        id: String(i._id),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOrigin(req);
    await requireSuperAdmin(req);
    const data = patchInquirySchema.parse(await req.json());
    if (!isValidObjectId(data.inquiryId)) {
      throw new ApiError(400, "Invalid inquiry ID", "INVALID_ID");
    }

    await connectDB();
    const { inquiryId, ...rest } = data;
    const updates: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) {
      if (v !== undefined) updates[k] = v;
    }

    const updated = await OnboardingInquiry.findByIdAndUpdate(
      toObjectId(data.inquiryId),
      { $set: updates },
      { new: true }
    ).lean();
    if (!updated) throw new ApiError(404, "Inquiry not found", "NOT_FOUND");

    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
