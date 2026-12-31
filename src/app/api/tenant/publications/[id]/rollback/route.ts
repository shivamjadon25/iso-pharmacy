import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "@/lib/db";
import { requireTenantContext } from "@/lib/tenant/context";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { rollbackToPublication } from "@/lib/services/publication";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "publication:rollback");
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid publication ID", "INVALID_ID");
    }

    const newPub = await rollbackToPublication({
      tenantId: ctx.activeTenantId,
      sourcePublicationId: id,
      userId: ctx.userId,
      userName: ctx.name,
      userEmail: ctx.email,
    });

    return NextResponse.json(
      { publication: { ...newPub.toObject(), id: String(newPub._id) } },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
