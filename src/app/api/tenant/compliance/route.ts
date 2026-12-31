import { NextRequest, NextResponse } from "next/server";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { licenceSchema, pharmacistSchema } from "@/lib/validators";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import {
  ComplianceRequirement,
  Licence,
  Pharmacist,
  Tenant,
} from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "tenant:view");
    await connectDB();
    const tid = toObjectId(ctx.activeTenantId);
    const tenant = await Tenant.findById(tid).select("pharmacyType").lean();

    const [licences, pharmacists, requirements] = await Promise.all([
      Licence.find({ tenantId: tid }).sort({ createdAt: -1 }).lean(),
      Pharmacist.find({ tenantId: tid }).sort({ isPrimary: -1, createdAt: -1 }).lean(),
      ComplianceRequirement.find({
        enabled: true,
        appliesTo: tenant?.pharmacyType || "retail",
      })
        .sort({ sortOrder: 1 })
        .lean(),
    ]);

    return NextResponse.json({ licences, pharmacists, requirements });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const body = await req.json();
    const kind = body?.kind as "licence" | "pharmacist";
    await connectDB();

    if (kind === "licence") {
      const ctx = await requireTenantContext(req, "licence:manage");
      const data = licenceSchema.parse(body);
      const licence = await Licence.create({
        tenantId: toObjectId(ctx.activeTenantId),
        licenceNumber: data.licenceNumber,
        licenceType: data.licenceType,
        holderName: data.holderName,
        issuingAuthority:
          data.issuingAuthority ||
          "Food Safety and Drug Administration, Uttar Pradesh",
        issueDate: data.issueDate ? new Date(data.issueDate) : null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        documentFileId:
          data.documentFileId && isValidObjectId(data.documentFileId)
            ? toObjectId(data.documentFileId)
            : null,
        isPubliclyVisible: data.isPubliclyVisible,
        verificationStatus: "pending_review",
      });

      await recordAuditLog({
        tenantId: ctx.activeTenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "licence.create",
        resource: "licences",
        resourceId: String(licence._id),
        after: { licenceNumber: licence.licenceNumber, status: "pending_review" },
      });

      return NextResponse.json({ licence }, { status: 201 });
    }

    if (kind === "pharmacist") {
      const ctx = await requireTenantContext(req, "pharmacist:manage");
      const data = pharmacistSchema.parse(body);
      const pharmacist = await Pharmacist.create({
        tenantId: toObjectId(ctx.activeTenantId),
        fullName: data.fullName,
        registrationNumber: data.registrationNumber,
        pharmacyCouncil: data.pharmacyCouncil || "Uttar Pradesh Pharmacy Council",
        photoFileId:
          data.photoFileId && isValidObjectId(data.photoFileId)
            ? toObjectId(data.photoFileId)
            : null,
        certificateFileId:
          data.certificateFileId && isValidObjectId(data.certificateFileId)
            ? toObjectId(data.certificateFileId)
            : null,
        publicDisplayConsent: data.publicDisplayConsent,
        consentRecordedAt: data.publicDisplayConsent ? new Date() : null,
        isPrimary: data.isPrimary,
        verificationStatus: "pending_review",
      });

      await recordAuditLog({
        tenantId: ctx.activeTenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "pharmacist.create",
        resource: "pharmacists",
        resourceId: String(pharmacist._id),
        after: {
          registrationNumber: pharmacist.registrationNumber,
          publicDisplayConsent: pharmacist.publicDisplayConsent,
        },
      });

      return NextResponse.json({ pharmacist }, { status: 201 });
    }

    throw new ApiError(400, "Invalid compliance record kind", "INVALID_KIND");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const kind = req.nextUrl.searchParams.get("kind");
    const id = req.nextUrl.searchParams.get("id");
    if (!id || !isValidObjectId(id)) {
      throw new ApiError(400, "Invalid record ID", "INVALID_ID");
    }

    await connectDB();
    if (kind === "licence") {
      const ctx = await requireTenantContext(req, "licence:manage");
      const deleted = await Licence.findOneAndDelete(
        scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) })
      );
      if (!deleted) throw new ApiError(404, "Licence not found", "NOT_FOUND");
      return NextResponse.json({ ok: true });
    }
    if (kind === "pharmacist") {
      const ctx = await requireTenantContext(req, "pharmacist:manage");
      const deleted = await Pharmacist.findOneAndDelete(
        scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) })
      );
      if (!deleted) throw new ApiError(404, "Pharmacist not found", "NOT_FOUND");
      return NextResponse.json({ ok: true });
    }
    throw new ApiError(400, "Invalid compliance kind", "INVALID_KIND");
  } catch (err) {
    return handleApiError(err);
  }
}
