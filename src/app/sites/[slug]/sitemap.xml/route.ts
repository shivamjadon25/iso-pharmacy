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
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}</loc>
    <lastmod>${new Date(tenant.updatedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=3600",
      Vary: "Host",
    },
  });
}
