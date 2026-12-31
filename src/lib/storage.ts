import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { getEnv } from "@/lib/env";
import { sanitizeFilename } from "@/lib/utils";
import { sha256Hex } from "@/lib/security/crypto";
import { ApiError } from "@/lib/security/http";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_BY_PURPOSE: Record<string, Set<string>> = {
  logo: new Set(["image/png", "image/jpeg", "image/webp"]),
  hero: new Set(["image/png", "image/jpeg", "image/webp"]),
  favicon: new Set(["image/png", "image/x-icon", "image/vnd.microsoft.icon", "image/webp"]),
  pharmacist_photo: new Set(["image/png", "image/jpeg", "image/webp"]),
  licence_document: new Set(["application/pdf", "image/png", "image/jpeg"]),
  pharmacist_certificate: new Set(["application/pdf", "image/png", "image/jpeg"]),
  excel_import: new Set([
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
    "text/csv",
  ]),
  other: new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
};

export function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  const header = buffer.subarray(0, 8);

  if (mimeType === "image/png") {
    return header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  }
  if (mimeType === "image/jpeg") {
    return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      header.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "application/pdf") {
    return header.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    return header[0] === 0x50 && header[1] === 0x4b; // ZIP container
  }
  // Allow ICO / CSV / legacy XLS with stricter extension check handled by caller
  return true;
}

export function validateUploadFile(params: {
  purpose: string;
  mimeType: string;
  sizeBytes: number;
  buffer: Buffer;
}) {
  if (params.sizeBytes <= 0 || params.sizeBytes > MAX_FILE_SIZE_BYTES) {
    throw new ApiError(400, "File must be between 1 byte and 10 MB", "INVALID_FILE_SIZE");
  }

  const allowed = ALLOWED_MIME_BY_PURPOSE[params.purpose] ?? ALLOWED_MIME_BY_PURPOSE.other!;
  if (!allowed.has(params.mimeType)) {
    throw new ApiError(
      400,
      `File type ${params.mimeType} is not allowed for ${params.purpose}`,
      "INVALID_FILE_TYPE"
    );
  }

  if (!validateMagicBytes(params.buffer, params.mimeType)) {
    throw new ApiError(
      400,
      "File signature does not match the declared file type",
      "FILE_SIGNATURE_MISMATCH"
    );
  }
}

export function buildTenantStorageKey(
  tenantId: string,
  purpose: string,
  originalName: string
): string {
  const safeName = sanitizeFilename(originalName);
  const rand = crypto.randomBytes(8).toString("hex");
  return `tenants/${tenantId}/${purpose}/${Date.now()}-${rand}-${safeName}`;
}

export function compressBufferHard(buffer: Buffer): {
  data: Buffer;
  isCompressed: boolean;
  compressedSizeBytes: number;
} {
  const deflated = zlib.deflateSync(buffer, { level: 9 });
  if (deflated.length < buffer.length) {
    return {
      data: deflated,
      isCompressed: true,
      compressedSizeBytes: deflated.length,
    };
  }
  return {
    data: buffer,
    isCompressed: false,
    compressedSizeBytes: buffer.length,
  };
}

export function decompressStoredBuffer(data: Buffer, isCompressed?: boolean): Buffer {
  if (!isCompressed) return data;
  return zlib.inflateSync(data);
}

export async function saveFileToStorage(storageKey: string, buffer: Buffer): Promise<{
  provider: "local" | "r2" | "mongodb";
  checksumSha256: string;
  data?: Buffer;
  isCompressed?: boolean;
  compressedSizeBytes?: number;
}> {
  const env = getEnv();
  const checksumSha256 = sha256Hex(buffer);

  // Prevent path traversal
  if (storageKey.includes("..") || path.isAbsolute(storageKey)) {
    throw new ApiError(400, "Invalid storage key", "INVALID_STORAGE_KEY");
  }

  if (env.STORAGE_PROVIDER === "mongodb") {
    const maxMongoBytes = 2 * 1024 * 1024; // 2 MB strict cap before compression
    if (buffer.length > maxMongoBytes) {
      throw new ApiError(
        400,
        "Files stored in database must be 2 MB or smaller. Please compress the image/PDF before uploading.",
        "FILE_TOO_LARGE"
      );
    }
    const compressed = compressBufferHard(buffer);
    return {
      provider: "mongodb",
      checksumSha256,
      data: compressed.data,
      isCompressed: compressed.isCompressed,
      compressedSizeBytes: compressed.compressedSizeBytes,
    };
  }

  if (env.STORAGE_PROVIDER === "local") {
    const baseDir = path.resolve(process.cwd(), env.LOCAL_STORAGE_DIR);
    const fullPath = path.resolve(baseDir, storageKey);
    if (!fullPath.startsWith(baseDir + path.sep)) {
      throw new ApiError(400, "Invalid storage path", "PATH_TRAVERSAL_BLOCKED");
    }
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return { provider: "local", checksumSha256 };
  }

  // Cloudflare R2 integration stub: ready for S3 SDK / presigned URL credentials
  throw new ApiError(
    501,
    "Cloudflare R2 credentials not configured. Set STORAGE_PROVIDER=local for local development or configure R2_* environment variables.",
    "R2_NOT_CONFIGURED"
  );
}

export async function readFileFromStorage(storageKey: string): Promise<Buffer> {
  const env = getEnv();
  if (storageKey.includes("..") || path.isAbsolute(storageKey)) {
    throw new ApiError(400, "Invalid storage key", "INVALID_STORAGE_KEY");
  }
  const baseDir = path.resolve(process.cwd(), env.LOCAL_STORAGE_DIR);
  const fullPath = path.resolve(baseDir, storageKey);
  if (!fullPath.startsWith(baseDir + path.sep)) {
    throw new ApiError(400, "Invalid storage path", "PATH_TRAVERSAL_BLOCKED");
  }
  return fs.readFile(fullPath);
}
