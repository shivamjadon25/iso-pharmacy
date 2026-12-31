import { connectDB } from "@/lib/db";
import { Domain, Tenant, type ITenant } from "@/models";

const HOSTNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;

export function normalizeHostname(rawHost: string | null | undefined): string | null {
  if (!rawHost) return null;
  const cleaned = rawHost.trim().toLowerCase().split(":")[0]?.replace(/\.$/, "") ?? "";
  if (!cleaned || cleaned.length > 253) return null;
  if (!HOSTNAME_REGEX.test(cleaned)) return null;
  return cleaned;
}

export function isPlatformRootHost(hostname: string): boolean {
  const baseDomain = (process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in").toLowerCase();
  let appHost = "";
  try {
    if (process.env.NEXT_PUBLIC_APP_URL) {
      appHost = new URL(process.env.NEXT_PUBLIC_APP_URL).hostname.toLowerCase();
    }
  } catch {
    appHost = "";
  }
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === baseDomain ||
    hostname === appHost ||
    hostname === `www.${baseDomain}` ||
    hostname === `app.${baseDomain}` ||
    hostname === `pharmacy.${baseDomain}` ||
    hostname.endsWith(".vercel.app")
  );
}

/**
 * Safely resolves a tenant strictly from a validated hostname against registered
 * Domain records or active platform subdomains. Prevents Host header attacks.
 */
export async function resolveTenantByHost(rawHost: string | null | undefined): Promise<ITenant | null> {
  const hostname = normalizeHostname(rawHost);
  if (!hostname || isPlatformRootHost(hostname)) return null;

  await connectDB();

  // 1. Check explicitly verified custom or subdomain mapping first
  const domain = await Domain.findOne({
    hostname,
    status: "verified",
  }).lean();

  if (domain) {
    const tenant = await Tenant.findOne({
      _id: domain.tenantId,
      status: { $in: ["active", "onboarding"] },
    }).lean();
    return tenant;
  }

  // 2. Fallback to platform wildcard subdomain: <slug>.<PLATFORM_BASE_DOMAIN>
  const baseDomain = (process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in").toLowerCase();
  const suffix = `.${baseDomain}`;
  if (hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length);
    if (sub && !sub.includes(".")) {
      const tenant = await Tenant.findOne({
        slug: sub,
        status: { $in: ["active", "onboarding"] },
      }).lean();
      return tenant;
    }
  }

  return null;
}

export async function resolveTenantBySlug(rawSlug: string): Promise<ITenant | null> {
  const slug = rawSlug.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(slug)) return null;
  await connectDB();
  return Tenant.findOne({
    slug,
    status: { $in: ["active", "onboarding"] },
  }).lean();
}
