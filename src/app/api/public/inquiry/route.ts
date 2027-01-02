import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  ApiError,
  getClientIp,
  handleApiError,
  verifySameOrigin,
} from "@/lib/security/http";
import { sendEmail } from "@/lib/notifications";
import { PHARMACY_TYPES } from "@/lib/constants";
import { OnboardingInquiry } from "@/models";

const inquirySchema = z.object({
  pharmacyType: z.enum(PHARMACY_TYPES).default("retail"),
  pharmacyName: z.string().trim().min(2).max(160),
  legalBusinessName: z.string().trim().max(160).optional().default(""),
  ownerName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160).toLowerCase(),
  phone: z.string().trim().min(7).max(30),
  whatsappNumber: z.string().trim().max(30).optional().default(""),
  addressLine1: z.string().trim().min(3).max(240),
  city: z.string().trim().min(2).max(100),
  district: z.string().trim().max(100).optional().default(""),
  state: z.string().trim().min(2).max(100).default("Uttar Pradesh"),
  pinCode: z.string().trim().min(4).max(20),
  googleMapsUrl: z.string().trim().max(500).optional().default(""),
  operatingHoursSummary: z.string().trim().max(240).optional().default(""),
  description: z.string().trim().max(1500).optional().default(""),
  preferredSubdomain: z.string().trim().max(60).optional().default(""),
  preferredTemplateKey: z.string().trim().max(80).optional().default(""),
  preferredPlanKey: z.enum(["basic", "standard", "premium"]).optional().default("standard"),
  preferredBillingCycle: z.enum(["monthly", "annual"]).optional().default("monthly"),
  language: z.enum(["en", "hi"]).optional().default("en"),
  licenceNumber: z.string().trim().max(100).optional().default(""),
  licenceType: z.string().trim().max(100).optional().default(""),
  licenceHolderName: z.string().trim().max(160).optional().default(""),
  issuingAuthority: z.string().trim().max(200).optional().default(""),
  pharmacistName: z.string().trim().max(160).optional().default(""),
  pharmacistRegNumber: z.string().trim().max(100).optional().default(""),
  pharmacistPhotoUrl: z.string().trim().max(500).optional().default(""),
  pharmacistCouncil: z.string().trim().max(160).optional().default(""),
  publicDisplayConsent: z.boolean().optional().default(false),
  hospitalName: z.string().trim().max(200).optional().default(""),
  hospitalDepartment: z.string().trim().max(160).optional().default(""),
  hospitalRegistrationDetails: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().max(1500).optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ip = getClientIp(req);
    const rl = checkRateLimit(`inquiry:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      throw new ApiError(429, "Too many submissions. Please try again in a minute.", "RATE_LIMITED");
    }

    const data = inquirySchema.parse(await req.json());
    await connectDB();

    const inquiry = await OnboardingInquiry.create({
      ...data,
      whatsappNumber: data.whatsappNumber || data.phone,
      district: data.district || data.city,
      status: "new",
    });

    const notifyEmail = process.env.SEED_SUPER_ADMIN_EMAIL || "admin@isomorphic.in";
    await sendEmail({
      to: notifyEmail,
      subject: `New Pharmacy Inquiry: ${data.pharmacyName} (${data.city})`,
      text: [
        `Type: ${data.pharmacyType}`,
        `Pharmacy: ${data.pharmacyName}`,
        `Owner: ${data.ownerName}`,
        `Phone: ${data.phone}`,
        `WhatsApp: ${data.whatsappNumber || data.phone}`,
        `Email: ${data.email}`,
        `Address: ${data.addressLine1}, ${data.city}, ${data.state} - ${data.pinCode}`,
        data.operatingHoursSummary ? `Hours: ${data.operatingHoursSummary}` : "",
        data.preferredTemplateKey ? `Template: ${data.preferredTemplateKey}` : "",
        data.preferredSubdomain ? `Subdomain: ${data.preferredSubdomain}` : "",
        data.licenceNumber ? `Licence: ${data.licenceNumber}` : "",
        data.pharmacistName ? `Pharmacist: ${data.pharmacistName} (${data.pharmacistRegNumber || "no reg"})` : "",
        data.hospitalName ? `Hospital: ${data.hospitalName} / ${data.hospitalDepartment}` : "",
        "",
        "Review and click Onboard Now in /admin → Inquiries.",
      ]
        .filter(Boolean)
        .join("\n"),
    });

    return NextResponse.json(
      { ok: true, id: String(inquiry._id) },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
