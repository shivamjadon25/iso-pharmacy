import { connectDB } from "@/lib/db";
import { getPublicCatalogueForTenant } from "@/lib/services/publication";
import { resolveTenantBySlug } from "@/lib/tenant/resolve";
import {
  Domain,
  Licence,
  Pharmacist,
  PharmacyDetails,
  TenantSettings,
} from "@/models";

export async function getPublicSiteData(slug: string, opts?: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}) {
  await connectDB();
  const tenant = await resolveTenantBySlug(slug);
  if (!tenant) return null;

  const [details, settings, licences, pharmacists, customDomain, catalogue] =
    await Promise.all([
      PharmacyDetails.findOne({ tenantId: tenant._id })
        .select(
          "pharmacyName legalBusinessName ownerName email phone whatsappNumber addressLine1 addressLine2 city district state pinCode googleMapsUrl googleMapsEmbedUrl description operatingHours hospitalName hospitalAddress hospitalRegistrationDetails hospitalDepartment hospitalComplianceFields"
        )
        .lean(),
      TenantSettings.findOne({ tenantId: tenant._id }).lean(),
      Licence.find({ tenantId: tenant._id, isPubliclyVisible: true })
        .select(
          "licenceNumber licenceType holderName issuingAuthority issueDate expiryDate verificationStatus"
        )
        .lean(),
      Pharmacist.find({
        tenantId: tenant._id,
        publicDisplayConsent: true,
      })
        .select(
          "fullName registrationNumber pharmacyCouncil verificationStatus isPrimary photoFileId photoUrl"
        )
        .sort({ isPrimary: -1 })
        .lean(),
      Domain.findOne({
        tenantId: tenant._id,
        type: "custom",
        status: "verified",
        isPrimary: true,
      })
        .select("hostname")
        .lean(),
      getPublicCatalogueForTenant({
        tenantId: String(tenant._id),
        search: opts?.search,
        category: opts?.category,
        page: opts?.page,
        limit: opts?.limit ?? 24,
      }),
    ]);

  return {
    tenant: {
      id: String(tenant._id),
      name: tenant.name,
      slug: tenant.slug,
      pharmacyType: tenant.pharmacyType,
      status: tenant.status,
      lastPublishedAt: tenant.lastPublishedAt,
      customDomain: customDomain?.hostname || null,
    },
    details,
    settings,
    licences,
    pharmacists: pharmacists.map((p) => ({
      fullName: p.fullName,
      registrationNumber: p.registrationNumber,
      pharmacyCouncil: p.pharmacyCouncil,
      verificationStatus: p.verificationStatus,
      isPrimary: p.isPrimary,
      photoUrl: p.photoUrl || null,
    })),
    catalogue,
  };
}
