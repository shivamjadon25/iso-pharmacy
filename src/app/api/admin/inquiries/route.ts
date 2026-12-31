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
    const updates: Record<string, unknown> = {};
    if (data.status !== undefined) updates.status = data.status;
    if (data.adminNotes !== undefined) updates.adminNotes = data.adminNotes;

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
