import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicSiteData } from "@/lib/services/public-site";
import {
  PharmacyWebsite,
  type PublicSitePayload,
} from "@/components/templates/PharmacyWebsite";
import { getPublicSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicSiteData(slug, { limit: 1 });
  if (!data) return { title: "Pharmacy Not Found" };

  const title =
    data.settings?.seo?.metaTitle ||
    data.settings?.websiteTitle ||
    data.details?.pharmacyName ||
    data.tenant.name;
  const description =
    data.settings?.seo?.metaDescription ||
    data.settings?.websiteDescription ||
    `Published medicine catalogue and pharmacy details for ${title}.`;
  const canonical = getPublicSiteUrl(data.tenant.slug, data.tenant.customDomain);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website" },
  };
}

export default async function PublicPharmacyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicSiteData(slug, { limit: 24 });
  if (!data) notFound();

  const payload = JSON.parse(JSON.stringify(data)) as PublicSitePayload;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: data.details?.pharmacyName || data.tenant.name,
    url: getPublicSiteUrl(data.tenant.slug, data.tenant.customDomain),
    telephone: data.details?.phone || undefined,
    address: data.details?.city
      ? {
          "@type": "PostalAddress",
          streetAddress: data.details?.addressLine1 || "",
          addressLocality: data.details?.city,
          addressRegion: data.details?.state || "Uttar Pradesh",
          postalCode: data.details?.pinCode || "",
          addressCountry: "IN",
        }
      : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PharmacyWebsite data={payload} />
    </>
  );
}
