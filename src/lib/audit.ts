import { AuditLog } from "@/models";
import { toObjectId } from "@/lib/db";

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "tokenHash",
  "secret",
  "mfaSecret",
  "mfaSecretEncrypted",
  "apiKey",
  "authorization",
  "cookie",
]);

export function redactSensitiveData(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) return input.map(redactSensitiveData);
  if (typeof input !== "object") return input;

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(k) || SENSITIVE_KEYS.has(k.toLowerCase())) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !(v instanceof Date)) {
      out[k] = redactSensitiveData(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export interface AuditInput {
  tenantId?: string | null;
  userId?: string | null;
  userEmail?: string;
  action: string;
  resource: string;
  resourceId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
  severity?: "info" | "warning" | "security";
}

export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    await AuditLog.create({
      tenantId: input.tenantId ? toObjectId(input.tenantId) : null,
      userId: input.userId ? toObjectId(input.userId) : null,
      userEmail: input.userEmail || "",
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId ?? null,
      before: input.before
        ? (redactSensitiveData(input.before) as Record<string, unknown>)
        : null,
      after: input.after
        ? (redactSensitiveData(input.after) as Record<string, unknown>)
        : null,
      ipAddress: input.ipAddress || "",
      userAgent: input.userAgent || "",
      severity: input.severity || "info",
    });
  } catch (err) {
    console.error("[AUDIT_LOG_ERROR]", err instanceof Error ? err.message : "Failed");
  }
}
