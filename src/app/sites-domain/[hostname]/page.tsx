import { notFound } from "next/navigation";
import { resolveTenantByHost } from "@/lib/tenant/resolve";
import { getPublicSiteData } from "@/lib/services/public-site";
import {
  PharmacyWebsite,
  type PublicSitePayload,
} from "@/components/templates/PharmacyWebsite";

export const dynamic = "force-dynamic";

export default async function CustomDomainPharmacyPage({
  params,
}: {
  params: Promise<{ hostname: string }>;
}) {
  const { hostname } = await params;
  const decodedHost = decodeURIComponent(hostname);
  const tenant = await resolveTenantByHost(decodedHost);
  if (!tenant) notFound();

  const data = await getPublicSiteData(tenant.slug, { limit: 24 });
  if (!data) notFound();

  const payload = JSON.parse(JSON.stringify(data)) as PublicSitePayload;
  return <PharmacyWebsite data={payload} />;
}
