import type { NextRequest } from "next/server";
import type { FilterQuery } from "mongoose";
import { connectDB, toObjectId } from "@/lib/db";
import { getSession, type AuthSessionContext } from "@/lib/auth/session";
import { ApiError } from "@/lib/security/http";
import type { PermissionKey } from "@/lib/constants";
import { Tenant } from "@/models";

export interface TenantAuthContext extends AuthSessionContext {
  activeTenantId: string;
}

/**
 * Requires an authenticated session. Never trusts client-supplied identity headers.
 */
export async function requireAuth(
  req?: NextRequest | Request
): Promise<AuthSessionContext> {
  const ctx = await getSession(req);
  if (!ctx) {
    throw new ApiError(401, "Authentication required", "UNAUTHORIZED");
  }
  return ctx;
}

/**
 * Requires Super Admin role. Also enforces MFA verification if MFA is enabled on the account.
 */
export async function requireSuperAdmin(
  req?: NextRequest | Request
): Promise<AuthSessionContext> {
  const ctx = await requireAuth(req);
  if (!ctx.isSuperAdmin) {
    throw new ApiError(403, "Super admin access required", "FORBIDDEN");
  }
  if (ctx.mfaEnabled && !ctx.mfaVerified) {
    throw new ApiError(403, "MFA verification required", "MFA_REQUIRED");
  }
  return ctx;
}

/**
 * Central tenant isolation gate.
 * Derives tenantId strictly from the server-side session & active tenantUsers record.
 * Never accepts a tenantId supplied by the browser body, query string, or headers.
 */
export async function requireTenantContext(
  req?: NextRequest | Request,
  requiredPermission?: PermissionKey
): Promise<TenantAuthContext> {
  const ctx = await requireAuth(req);

  if (!ctx.activeTenantId) {
    throw new ApiError(
      403,
      "No active pharmacy tenant associated with this session",
      "NO_TENANT_CONTEXT"
    );
  }

  if (requiredPermission && !ctx.isSuperAdmin) {
    if (!ctx.permissions.includes(requiredPermission)) {
      throw new ApiError(
        403,
        `Missing required permission: ${requiredPermission}`,
        "PERMISSION_DENIED"
      );
    }
  }

  await connectDB();
  const tenant = await Tenant.findById(toObjectId(ctx.activeTenantId))
    .select("status")
    .lean();

  if (!tenant || tenant.status === "archived") {
    throw new ApiError(403, "Pharmacy account not accessible", "TENANT_UNAVAILABLE");
  }

  if (tenant.status === "suspended" && !ctx.isSuperAdmin) {
    throw new ApiError(
      403,
      "This pharmacy account is currently suspended. Contact support.",
      "TENANT_SUSPENDED"
    );
  }

  return ctx as TenantAuthContext;
}

/**
 * Always injects server-derived tenantId into MongoDB filter objects,
 * overwriting any accidental or attacker-supplied tenantId property.
 */
export function scopedFilter<T>(
  tenantId: string,
  filter: FilterQuery<T> = {}
): FilterQuery<T> {
  return {
    ...filter,
    tenantId: toObjectId(tenantId),
  };
}
