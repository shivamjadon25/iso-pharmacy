import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyPassword } from "@/lib/security/password";
import { decryptSecret } from "@/lib/security/crypto";
import { verifyTotpToken } from "@/lib/security/mfa";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  ApiError,
  getClientIp,
  handleApiError,
  verifySameOrigin,
} from "@/lib/security/http";
import { loginSchema } from "@/lib/validators";
import { createSession, setSessionCookie } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { User } from "@/models";

const MAX_FAILED_ATTEMPTS = 7;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ip = getClientIp(req);
    const rl = checkRateLimit(`login:${ip}`, 25, 60_000);
    if (!rl.allowed) {
      throw new ApiError(429, "Too many login attempts. Please wait a minute.", "RATE_LIMITED");
    }

    const body = await req.json();
    const data = loginSchema.parse(body);

    await connectDB();
    const user = await User.findOne({ email: data.email });

    if (!user || user.status !== "active") {
      await recordAuditLog({
        userEmail: data.email,
        action: "auth.login_failed",
        resource: "auth",
        ipAddress: ip,
        severity: "warning",
      });
      throw new ApiError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new ApiError(
        423,
        "Account temporarily locked due to repeated failed attempts. Try again later.",
        "ACCOUNT_LOCKED"
      );
    }

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) {
      const nextAttempts = (user.failedLoginAttempts || 0) + 1;
      const updates: Record<string, unknown> = {
        failedLoginAttempts: nextAttempts,
      };
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        updates.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      }
      await User.updateOne({ _id: user._id }, { $set: updates });

      await recordAuditLog({
        userId: String(user._id),
        userEmail: user.email,
        action: "auth.login_failed",
        resource: "auth",
        ipAddress: ip,
        severity: "warning",
      });
      throw new ApiError(401, "Invalid email or password.", "INVALID_CREDENTIALS");
    }

    let mfaVerified = true;
    if (user.mfaEnabled && user.mfaSecretEncrypted) {
      if (!data.totpCode) {
        return NextResponse.json(
          { mfaRequired: true, message: "Enter your 6-digit authenticator code." },
          { status: 202 }
        );
      }
      const secret = decryptSecret(user.mfaSecretEncrypted);
      if (!verifyTotpToken(secret, data.totpCode)) {
        await recordAuditLog({
          userId: String(user._id),
          userEmail: user.email,
          action: "auth.mfa_failed",
          resource: "auth",
          ipAddress: ip,
          severity: "security",
        });
        throw new ApiError(401, "Invalid authenticator code.", "INVALID_MFA_CODE");
      }
      mfaVerified = true;
    }

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          failedLoginAttempts: 0,
          lockedUntil: null,
          lastLoginAt: new Date(),
        },
      }
    );

    const session = await createSession({
      user,
      mfaVerified,
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || "",
    });

    await recordAuditLog({
      tenantId: session.activeTenantId,
      userId: String(user._id),
      userEmail: user.email,
      action: "auth.login",
      resource: "auth",
      ipAddress: ip,
    });

    const res = NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        isSuperAdmin: user.isSuperAdmin,
        mfaEnabled: user.mfaEnabled,
      },
      activeTenantId: session.activeTenantId,
    });
    setSessionCookie(res, session.rawToken, session.expiresAt);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
