import { NextResponse } from "next/server";
import { resolveTenantBySlug } from "@/lib/tenant/resolve";
import { getPublicSiteUrl } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const tenant = await resolveTenantBySlug(slug);
  if (!tenant) return new NextResponse("Not Found", { status: 404 });

  const url = getPublicSiteUrl(tenant.slug);
  const body = `User-agent: *\nAllow: /\nSitemap: ${url}/sitemap.xml\n`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain",
      "Cache-Control": "public, max-age=3600",
      Vary: "Host",
    },
  });
}
