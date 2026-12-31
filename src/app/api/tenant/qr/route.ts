import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext } from "@/lib/tenant/context";
import { handleApiError } from "@/lib/security/http";
import { getPublicSiteUrl } from "@/lib/utils";
import {
  generateQrPng,
  generateQrPosterPdf,
  generateQrSvg,
} from "@/lib/services/qr";
import { Domain, Licence, PharmacyDetails, Tenant } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "qr:download");
    const format = (req.nextUrl.searchParams.get("format") || "png").toLowerCase();
    await connectDB();

    const tid = toObjectId(ctx.activeTenantId);
    const [tenant, details, customDomain, licence] = await Promise.all([
      Tenant.findById(tid).lean(),
      PharmacyDetails.findOne({ tenantId: tid }).lean(),
      Domain.findOne({
        tenantId: tid,
        type: "custom",
        status: "verified",
        isPrimary: true,
      }).lean(),
      Licence.findOne({ tenantId: tid, isPubliclyVisible: true }).lean(),
    ]);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    const publicUrl = getPublicSiteUrl(tenant.slug, customDomain?.hostname || null);

    if (format === "svg") {
      const svg = await generateQrSvg(publicUrl);
      return new NextResponse(svg, {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml",
          "Content-Disposition": `attachment; filename="${tenant.slug}-qr.svg"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    if (format === "pdf" || format === "poster") {
      const address = details
        ? [details.addressLine1, details.city, details.state, details.pinCode]
            .filter(Boolean)
            .join(", ")
        : "";
      const pdf = await generateQrPosterPdf({
        pharmacyName: details?.pharmacyName || tenant.name,
        publicUrl,
        address,
        phone: details?.phone,
        licenceNumber: licence?.licenceNumber,
      });
      return new NextResponse(pdf as unknown as BodyInit, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${tenant.slug}-qr-poster-a4.pdf"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    const png = await generateQrPng(publicUrl, 768);
    return new NextResponse(png as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${tenant.slug}-qr.png"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
