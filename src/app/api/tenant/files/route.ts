import { NextRequest, NextResponse } from "next/server";
import { connectDB, isValidObjectId, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import {
  buildTenantStorageKey,
  decompressStoredBuffer,
  readFileFromStorage,
  saveFileToStorage,
  validateUploadFile,
} from "@/lib/storage";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { UploadedFile } from "@/models";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "files:upload");
    const formData = await req.formData();
    const file = formData.get("file");
    const purpose = String(formData.get("purpose") || "other");

    if (!(file instanceof File)) {
      throw new ApiError(400, "No file provided", "MISSING_FILE");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    validateUploadFile({
      purpose,
      mimeType: file.type,
      sizeBytes: file.size,
      buffer,
    });

    const storageKey = buildTenantStorageKey(
      ctx.activeTenantId,
      purpose,
      file.name
    );
    const saved = await saveFileToStorage(storageKey, buffer);

    await connectDB();
    const record = await UploadedFile.create({
      tenantId: toObjectId(ctx.activeTenantId),
      uploadedBy: toObjectId(ctx.userId),
      purpose,
      originalName: file.name,
      storageKey,
      mimeType: file.type,
      sizeBytes: file.size,
      checksumSha256: saved.checksumSha256,
      isPublic: ["logo", "hero", "favicon"].includes(purpose),
      provider: saved.provider,
      data: saved.data ?? null,
      isCompressed: saved.isCompressed ?? false,
      compressedSizeBytes: saved.compressedSizeBytes ?? file.size,
    });

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "file.upload",
      resource: "uploadedFiles",
      resourceId: String(record._id),
      after: { purpose, mimeType: file.type, sizeBytes: file.size },
    });

    return NextResponse.json(
      {
        file: {
          id: String(record._id),
          purpose: record.purpose,
          originalName: record.originalName,
          mimeType: record.mimeType,
          sizeBytes: record.sizeBytes,
          downloadUrl: `/api/tenant/files?id=${String(record._id)}`,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "files:view");
    const id = req.nextUrl.searchParams.get("id");
    if (!id || !isValidObjectId(id)) {
      throw new ApiError(400, "Invalid file ID", "INVALID_ID");
    }

    await connectDB();
    // Strictly scoped to authenticated tenant to prevent IDOR file theft!
    const file = await UploadedFile.findOne(
      scopedFilter(ctx.activeTenantId, { _id: toObjectId(id) })
    )
      .select("+data")
      .lean();

    if (!file) {
      throw new ApiError(404, "File not found", "NOT_FOUND");
    }

    const buffer =
      file.provider === "mongodb" && file.data
        ? decompressStoredBuffer(
            Buffer.isBuffer(file.data)
              ? file.data
              : Buffer.from(file.data as unknown as Uint8Array),
            file.isCompressed
          )
        : await readFileFromStorage(file.storageKey);
    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `inline; filename="${file.originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
