import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { publishSchema } from "@/lib/validators";
import { getClientIp, handleApiError, verifySameOrigin } from "@/lib/security/http";
import {
  buildPublicationPreview,
  publishStockSnapshot,
} from "@/lib/services/publication";
import { StockPublication } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const mode = req.nextUrl.searchParams.get("mode") || "history";
    const ctx = await requireTenantContext(
      req,
      mode === "preview" ? "publication:preview" : "publication:history"
    );
    await connectDB();

    if (mode === "preview") {
      const preview = await buildPublicationPreview(ctx.activeTenantId);
      return NextResponse.json({ preview });
    }

    const publications = await StockPublication.find(
      scopedFilter(ctx.activeTenantId, {})
    )
      .sort({ version: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      publications: publications.map((p) => ({
        ...p,
        id: String(p._id),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "publication:publish");
    const body = await req.json().catch(() => ({}));
    const data = publishSchema.parse(body);

    const publication = await publishStockSnapshot({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userName: ctx.name,
      userEmail: ctx.email,
      notes: data.notes,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json(
      { publication: { ...publication.toObject(), id: String(publication._id) } },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
