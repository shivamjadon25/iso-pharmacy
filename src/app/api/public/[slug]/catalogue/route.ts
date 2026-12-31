import { NextRequest, NextResponse } from "next/server";
import { resolveTenantBySlug } from "@/lib/tenant/resolve";
import { getPublicCatalogueForTenant } from "@/lib/services/publication";
import { handleApiError } from "@/lib/security/http";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const tenant = await resolveTenantBySlug(slug);
    if (!tenant) {
      return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
    }

    const sp = req.nextUrl.searchParams;
    const search = sp.get("search") || "";
    const category = sp.get("category") || "all";
    const page = Number.parseInt(sp.get("page") || "1", 10) || 1;
    const limit = Number.parseInt(sp.get("limit") || "24", 10) || 24;

    const catalogue = await getPublicCatalogueForTenant({
      tenantId: String(tenant._id),
      search,
      category,
      page,
      limit,
    });

    return NextResponse.json(catalogue, {
      headers: {
        // Strict tenant-scoped Vary header so CDNs never mix responses across pharmacies
        "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=120",
        Vary: "Host, Accept-Encoding",
        "X-Tenant-Slug": tenant.slug,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
