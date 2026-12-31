import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/security/password";
import { decryptSecret, encryptSecret, sha256Hex } from "@/lib/security/crypto";
import { redactSensitiveData } from "@/lib/audit";
import { normalizeHostname } from "@/lib/tenant/resolve";
import { computeEffectivePermissions } from "@/lib/auth/session";
import { isStalePublication, slugifySubdomain } from "@/lib/utils";
import { validateMagicBytes } from "@/lib/storage";
import { generateQrSvg } from "@/lib/services/qr";

describe("Security & Core Utilities", () => {
  it("hashes and verifies passwords with timing-safe scrypt", async () => {
    const hash = await hashPassword("StrongPass!2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("StrongPass!2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPass!2026", hash)).toBe(false);
  });

  it("encrypts and decrypts MFA secrets using AES-256-GCM", () => {
    const secret = "JBSWY3DPEHPK3PXP";
    const encrypted = encryptSecret(secret);
    expect(encrypted).not.toContain(secret);
    expect(decryptSecret(encrypted)).toBe(secret);
  });

  it("redacts passwords, tokens, and secrets from audit logs", () => {
    const redacted = redactSensitiveData({
      email: "user@example.com",
      password: "super-secret-password",
      nested: { mfaSecretEncrypted: "abc", token: "xyz", safe: "ok" },
    }) as Record<string, any>;
    expect(redacted.password).toBe("[REDACTED]");
    expect(redacted.nested.mfaSecretEncrypted).toBe("[REDACTED]");
    expect(redacted.nested.token).toBe("[REDACTED]");
    expect(redacted.nested.safe).toBe("ok");
    expect(redacted.email).toBe("user@example.com");
  });

  it("rejects malformed or injected Host headers", () => {
    expect(normalizeHostname("pharmacy-a.isopharmacy.in:443")).toBe(
      "pharmacy-a.isopharmacy.in"
    );
    expect(normalizeHostname("evil.com/path")).toBeNull();
    expect(normalizeHostname("evil.com\r\nX-Injected: 1")).toBeNull();
    expect(normalizeHostname("")).toBeNull();
  });

  it("computes least-privilege owner & staff permissions properly", () => {
    const ownerDefaultPerms = computeEffectivePermissions("pharmacy_owner");
    expect(ownerDefaultPerms).toContain("medicines:create");
    expect(ownerDefaultPerms).toContain("medicines:delete");
    expect(ownerDefaultPerms).toContain("publication:publish");
    expect(ownerDefaultPerms).not.toContain("branding:manage");
    expect(ownerDefaultPerms).not.toContain("template:manage");
    expect(ownerDefaultPerms).not.toContain("domain:manage");
    expect(ownerDefaultPerms).not.toContain("licence:manage");
    expect(ownerDefaultPerms).not.toContain("staff:manage");
    expect(ownerDefaultPerms).not.toContain("tenant:update");
    expect(ownerDefaultPerms).not.toContain("billing:manage");

    const ownerGrantedPerms = computeEffectivePermissions("pharmacy_owner", [
      "branding:manage",
      "template:manage",
    ]);
    expect(ownerGrantedPerms).toContain("branding:manage");
    expect(ownerGrantedPerms).toContain("template:manage");

    const staffPerms = computeEffectivePermissions("pharmacy_staff");
    expect(staffPerms).toContain("medicines:view");
    expect(staffPerms).toContain("stock:update");
    expect(staffPerms).not.toContain("publication:publish");
    expect(staffPerms).not.toContain("licence:manage");
    expect(staffPerms).not.toContain("staff:manage");
    expect(staffPerms).not.toContain("billing:manage");
    expect(staffPerms).not.toContain("branding:manage");
  });

  it("detects stale publications correctly", () => {
    const recent = new Date(Date.now() - 2 * 86400 * 1000);
    const old = new Date(Date.now() - 10 * 86400 * 1000);
    expect(isStalePublication(recent, 7)).toBe(false);
    expect(isStalePublication(old, 7)).toBe(true);
    expect(isStalePublication(null, 7)).toBe(true);
  });

  it("validates file magic bytes and prevents spoofed uploads", () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const spoofedPng = Buffer.from("<html><script>alert(1)</script></html>");
    expect(validateMagicBytes(validPng, "image/png")).toBe(true);
    expect(validateMagicBytes(spoofedPng, "image/png")).toBe(false);
  });

  it("slugifies subdomains and blocks reserved names", () => {
    expect(slugifySubdomain("Sharma Medical Store!")).toBe("sharma-medical-store");
    expect(slugifySubdomain("admin")).not.toBe("admin");
    expect(sha256Hex("hello")).toHaveLength(64);
  });

  it("generates clean QR SVG markup for public pharmacy URL", async () => {
    const svg = await generateQrSvg("https://sharma-medical-agra.isopharmacy.in");
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
  });
});
