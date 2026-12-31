import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  getRawSessionToken,
  getSession,
  revokeSessionByToken,
} from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp, handleApiError } from "@/lib/security/http";

export async function POST(req: NextRequest) {
  try {
    const ctx = await getSession(req);
    const token = await getRawSessionToken(req);
    await revokeSessionByToken(token);

    if (ctx) {
      await recordAuditLog({
        tenantId: ctx.activeTenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "auth.logout",
        resource: "auth",
        ipAddress: getClientIp(req),
      });
    }

    const res = NextResponse.json({ ok: true });
    clearSessionCookie(res);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
