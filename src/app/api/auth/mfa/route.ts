import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, toObjectId } from "@/lib/db";
import { requireAuth } from "@/lib/tenant/context";
import { decryptSecret, encryptSecret } from "@/lib/security/crypto";
import {
  generateQrDataUrl,
  generateTotpSetup,
  verifyTotpToken,
} from "@/lib/security/mfa";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { Session, User } from "@/models";

const verifySchema = z.object({
  action: z.enum(["setup", "enable", "disable"]),
  totpCode: z.string().optional(),
  secret: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireAuth(req);
    const body = verifySchema.parse(await req.json());
    await connectDB();

    const user = await User.findById(toObjectId(ctx.userId));
    if (!user) throw new ApiError(404, "User not found", "USER_NOT_FOUND");

    if (body.action === "setup") {
      const setup = generateTotpSetup(user.email);
      const qrDataUrl = await generateQrDataUrl(setup.otpauthUrl);
      return NextResponse.json({
        secret: setup.base32Secret,
        otpauthUrl: setup.otpauthUrl,
        qrDataUrl,
      });
    }

    if (body.action === "enable") {
      if (!body.secret || !body.totpCode) {
        throw new ApiError(400, "Secret and 6-digit code are required", "MISSING_MFA_FIELDS");
      }
      if (!verifyTotpToken(body.secret, body.totpCode)) {
        throw new ApiError(400, "Invalid verification code", "INVALID_MFA_CODE");
      }
      user.mfaEnabled = true;
      user.mfaSecretEncrypted = encryptSecret(body.secret);
      await user.save();
      await Session.updateOne(
        { _id: toObjectId(ctx.sessionId) },
        { $set: { mfaVerified: true } }
      );
      await recordAuditLog({
        tenantId: ctx.activeTenantId,
        userId: ctx.userId,
        userEmail: ctx.email,
        action: "security.mfa_enabled",
        resource: "users",
        resourceId: ctx.userId,
        severity: "security",
      });
      return NextResponse.json({ mfaEnabled: true });
    }

    // disable
    if (!user.mfaEnabled || !user.mfaSecretEncrypted) {
      return NextResponse.json({ mfaEnabled: false });
    }
    if (!body.totpCode) {
      throw new ApiError(400, "Current 6-digit code required to disable MFA", "MISSING_MFA_CODE");
    }
    const currentSecret = decryptSecret(user.mfaSecretEncrypted);
    if (!verifyTotpToken(currentSecret, body.totpCode)) {
      throw new ApiError(401, "Invalid authenticator code", "INVALID_MFA_CODE");
    }
    user.mfaEnabled = false;
    user.mfaSecretEncrypted = null;
    await user.save();
    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "security.mfa_disabled",
      resource: "users",
      resourceId: ctx.userId,
      severity: "security",
    });
    return NextResponse.json({ mfaEnabled: false });
  } catch (err) {
    return handleApiError(err);
  }
}
