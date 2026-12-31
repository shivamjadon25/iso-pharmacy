import { NextRequest, NextResponse } from "next/server";

const HOSTNAME_REGEX =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;

function isRootHost(hostname: string): boolean {
  const baseDomain = (
    process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in"
  ).toLowerCase();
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
 * Edge middleware handles safe subdomain/custom-domain rewriting to /sites/[slug]
 * without trusting arbitrary headers. Actual tenant verification against MongoDB
 * always happens server-side in route handlers & server components.
 */
export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const pathname = url.pathname;

  // Never rewrite API, static, or internal paths
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/sites/")
  ) {
    return NextResponse.next();
  }

  const rawHost = req.headers.get("host") || "";
  const hostname = rawHost.trim().toLowerCase().split(":")[0]?.replace(/\.$/, "") ?? "";

  if (!hostname || !HOSTNAME_REGEX.test(hostname) || isRootHost(hostname)) {
    return NextResponse.next();
  }

  const baseDomain = (
    process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in"
  ).toLowerCase();
  const suffix = `.${baseDomain}`;

  // Platform wildcard subdomain: pharmacy-a.isomorphic.in -> /sites/pharmacy-a
  if (hostname.endsWith(suffix)) {
    const slug = hostname.slice(0, -suffix.length);
    if (slug && !slug.includes(".") && /^[a-z0-9-]+$/.test(slug)) {
      url.pathname = `/sites/${slug}${pathname === "/" ? "" : pathname}`;
      const res = NextResponse.rewrite(url);
      res.headers.set("x-tenant-host", hostname);
      return res;
    }
  }

  // Verified custom domains resolve via /api/public/resolve-host in the page loader
  url.pathname = `/sites-domain/${encodeURIComponent(hostname)}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.rewrite(url);
  res.headers.set("x-tenant-host", hostname);
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
