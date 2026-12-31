import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { generateOpaqueToken, sha256Hex } from "@/lib/security/crypto";
import { Session, TenantUser, User, type IUser } from "@/models";
import {
  DEFAULT_ROLE_PERMISSIONS,
  type PermissionKey,
  type SystemRole,
} from "@/lib/constants";

export const SESSION_COOKIE_NAME = "iso_session";

export interface AuthSessionContext {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  isSuperAdmin: boolean;
  mfaEnabled: boolean;
  mfaVerified: boolean;
  activeTenantId: string | null;
  role: SystemRole | null;
  permissions: PermissionKey[];
}

export function computeEffectivePermissions(
  role: Exclude<SystemRole, "super_admin">,
  customPermissions: string[] = [],
  deniedPermissions: string[] = []
): PermissionKey[] {
  const base = new Set<string>(DEFAULT_ROLE_PERMISSIONS[role] || []);
  for (const p of customPermissions) base.add(p);
  for (const d of deniedPermissions) base.delete(d);
  return Array.from(base) as PermissionKey[];
}

export async function createSession(params: {
  user: Pick<IUser, "_id" | "isSuperAdmin" | "mfaEnabled">;
  activeTenantId?: string | null;
  mfaVerified?: boolean;
  ipAddress?: string;
  userAgent?: string;
}) {
  await connectDB();
  const rawToken = generateOpaqueToken(32);
  const tokenHash = sha256Hex(rawToken);
  const ttlDays = getEnv().SESSION_TTL_DAYS;
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  let resolvedTenantId = params.activeTenantId ?? null;
  if (!resolvedTenantId && !params.user.isSuperAdmin) {
    const firstMembership = await TenantUser.findOne({
      userId: params.user._id,
      status: "active",
    })
      .sort({ createdAt: 1 })
      .lean();
    if (firstMembership) {
      resolvedTenantId = String(firstMembership.tenantId);
    }
  }

  await Session.create({
    tokenHash,
    userId: params.user._id,
    activeTenantId: resolvedTenantId ? toObjectId(resolvedTenantId) : null,
    mfaVerified: params.mfaVerified ?? !params.user.mfaEnabled,
    ipAddress: params.ipAddress || "",
    userAgent: params.userAgent || "",
    expiresAt,
  });

  return { rawToken, expiresAt, activeTenantId: resolvedTenantId };
}

export function setSessionCookie(
  res: NextResponse,
  rawToken: string,
  expiresAt: Date
): void {
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getRawSessionToken(req?: NextRequest | Request): Promise<string | null> {
  if (req && "cookies" in req && typeof req.cookies?.get === "function") {
    return req.cookies.get(SESSION_COOKIE_NAME)?.value ?? null;
  }

  if (req) {
    const cookieHeader = req.headers.get("cookie") || "";
    const parts = cookieHeader.split(";");
    for (const part of parts) {
      const [k, ...v] = part.trim().split("=");
      if (k === SESSION_COOKIE_NAME) {
        return decodeURIComponent(v.join("="));
      }
    }
    return null;
  }

  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function resolveSessionContext(
  rawToken: string | null
): Promise<AuthSessionContext | null> {
  if (!rawToken || rawToken.length < 16) return null;
  await connectDB();

  const tokenHash = sha256Hex(rawToken);
  const session = await Session.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) return null;

  const user = await User.findOne({
    _id: session.userId,
    status: "active",
  })
    .select("_id email name isSuperAdmin mfaEnabled status")
    .lean();

  if (!user) return null;

  let activeTenantId = session.activeTenantId
    ? String(session.activeTenantId)
    : null;
  let role: SystemRole | null = user.isSuperAdmin ? "super_admin" : null;
  let permissions: PermissionKey[] = [];

  if (activeTenantId) {
    const membership = await TenantUser.findOne({
      tenantId: toObjectId(activeTenantId),
      userId: user._id,
      status: "active",
    }).lean();

    if (membership) {
      role = membership.role;
      permissions = computeEffectivePermissions(
        membership.role,
        membership.customPermissions,
        membership.deniedPermissions
      );
    } else if (!user.isSuperAdmin) {
      // Membership revoked or removed: clear effective tenant access
      activeTenantId = null;
      role = null;
      permissions = [];
    }
  }

  return {
    sessionId: String(session._id),
    userId: String(user._id),
    email: user.email,
    name: user.name,
    isSuperAdmin: user.isSuperAdmin,
    mfaEnabled: user.mfaEnabled,
    mfaVerified: session.mfaVerified,
    activeTenantId,
    role,
    permissions,
  };
}

export async function getSession(
  req?: NextRequest | Request
): Promise<AuthSessionContext | null> {
  const token = await getRawSessionToken(req);
  return resolveSessionContext(token);
}

export async function revokeSessionByToken(rawToken: string | null): Promise<void> {
  if (!rawToken) return;
  await connectDB();
  await Session.updateOne(
    { tokenHash: sha256Hex(rawToken) },
    { $set: { revokedAt: new Date() } }
  );
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await connectDB();
  await Session.updateMany(
    { userId: toObjectId(userId), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}
