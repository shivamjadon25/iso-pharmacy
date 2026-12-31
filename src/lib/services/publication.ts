import { connectDB, toObjectId, withOptionalTransaction } from "@/lib/db";
import { recordAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { escapeRegex, isStalePublication } from "@/lib/utils";
import { getEnv } from "@/lib/env";
import { ApiError } from "@/lib/security/http";
import {
  InternalStockRecord,
  Medicine,
  StockPublication,
  StockPublicationItem,
  Tenant,
  TenantSettings,
  type IStockPublicationItem,
} from "@/models";

export interface PreviewItem {
  medicineId: string;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
  packSize: string;
  category: string;
  availability: "in_stock" | "low_stock" | "out_of_stock" | "on_request";
  publicPrice: number | null;
  priceCategory: string;
  disclosedPurchasePrice: number | null;
}

export async function buildPublicationPreview(tenantId: string): Promise<{
  items: PreviewItem[];
  categories: string[];
  totalCount: number;
  inStockCount: number;
  includeHospitalPurchasePrice: boolean;
}> {
  await connectDB();
  const tid = toObjectId(tenantId);

  const [tenant, settings, medicines, stockRecords] = await Promise.all([
    Tenant.findById(tid).select("pharmacyType").lean(),
    TenantSettings.findOne({ tenantId: tid })
      .select("hospitalVisiblePriceFields showMedicinePrices")
      .lean(),
    Medicine.find({ tenantId: tid, archived: false, publishable: true })
      .select(
        "_id name brandName genericName manufacturer strength dosageForm packSize category publicPrice priceCategory internalPurchasePrice"
      )
      .sort({ name: 1 })
      .lean(),
    InternalStockRecord.find({ tenantId: tid })
      .select("medicineId availability")
      .lean(),
  ]);

  const stockMap = new Map(
    stockRecords.map((r) => [String(r.medicineId), r.availability])
  );

  const includeHospitalPurchasePrice =
    tenant?.pharmacyType === "hospital" &&
    Boolean(settings?.hospitalVisiblePriceFields?.includes("purchasePrice"));

  const items: PreviewItem[] = medicines.map((med) => ({
    medicineId: String(med._id),
    name: med.name,
    brandName: med.brandName || "",
    genericName: med.genericName || "",
    manufacturer: med.manufacturer || "",
    strength: med.strength || "",
    dosageForm: med.dosageForm || "",
    packSize: med.packSize || "",
    category: med.category || "General",
    availability: stockMap.get(String(med._id)) || "out_of_stock",
    publicPrice: settings?.showMedicinePrices === false ? null : (med.publicPrice ?? null),
    priceCategory: med.priceCategory || "",
    disclosedPurchasePrice: includeHospitalPurchasePrice
      ? (med.internalPurchasePrice ?? null)
      : null,
  }));

  const categories = Array.from(new Set(items.map((i) => i.category))).sort();
  const inStockCount = items.filter(
    (i) => i.availability === "in_stock" || i.availability === "low_stock"
  ).length;

  return {
    items,
    categories,
    totalCount: items.length,
    inStockCount,
    includeHospitalPurchasePrice,
  };
}

/**
 * Formally publishes internal stock into a NEW immutable public snapshot.
 * Previous snapshots are never mutated (only status changes to superseded).
 */
export async function publishStockSnapshot(params: {
  tenantId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  notes?: string;
  ipAddress?: string;
}) {
  const preview = await buildPublicationPreview(params.tenantId);

  const publication = await withOptionalTransaction(async (session) => {
    const tid = toObjectId(params.tenantId);
    const latest = await StockPublication.findOne({ tenantId: tid })
      .sort({ version: -1 })
      .select("version")
      .session(session)
      .lean();

    const nextVersion = (latest?.version ?? 0) + 1;

    await StockPublication.updateMany(
      { tenantId: tid, status: "active" },
      { $set: { status: "superseded" } },
      session ? { session } : undefined
    );

    const [createdPub] = await StockPublication.create(
      [
        {
          tenantId: tid,
          version: nextVersion,
          status: "active",
          publishedBy: toObjectId(params.userId),
          publishedByName: params.userName,
          publishedAt: new Date(),
          itemCount: preview.totalCount,
          inStockCount: preview.inStockCount,
          notes: params.notes || "",
          categories: preview.categories,
        },
      ],
      session ? { session } : undefined
    );

    if (!createdPub) {
      throw new ApiError(500, "Failed to create publication snapshot", "PUBLICATION_FAILED");
    }

    if (preview.items.length > 0) {
      const docs = preview.items.map((item) => ({
        tenantId: tid,
        publicationId: createdPub._id,
        medicineId: toObjectId(item.medicineId),
        name: item.name,
        brandName: item.brandName,
        genericName: item.genericName,
        manufacturer: item.manufacturer,
        strength: item.strength,
        dosageForm: item.dosageForm,
        packSize: item.packSize,
        category: item.category,
        availability: item.availability,
        publicPrice: item.publicPrice,
        priceCategory: item.priceCategory,
        disclosedPurchasePrice: item.disclosedPurchasePrice,
      }));
      await StockPublicationItem.insertMany(docs, session ? { session } : {});
    }

    await Tenant.updateOne(
      { _id: tid },
      {
        $set: {
          activePublicationId: createdPub._id,
          lastPublishedAt: createdPub.publishedAt,
        },
      },
      session ? { session } : undefined
    );

    return createdPub;
  });

  await recordAuditLog({
    tenantId: params.tenantId,
    userId: params.userId,
    userEmail: params.userEmail,
    action: "publication.publish",
    resource: "stockPublications",
    resourceId: String(publication._id),
    after: {
      version: publication.version,
      itemCount: publication.itemCount,
      inStockCount: publication.inStockCount,
    },
    ipAddress: params.ipAddress,
  });

  await createNotification({
    tenantId: params.tenantId,
    userId: params.userId,
    event: "stock_published",
    title: `Public stock v${publication.version} published`,
    message: `${publication.itemCount} medicine(s) are now live on your public pharmacy website.`,
  });

  return publication;
}

/**
 * Rolls back public stock by creating a NEW immutable snapshot copied from a historical
 * snapshot owned by the SAME tenant. Old snapshots remain intact.
 */
export async function rollbackToPublication(params: {
  tenantId: string;
  sourcePublicationId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  notes?: string;
}) {
  await connectDB();
  const tid = toObjectId(params.tenantId);
  const sourceId = toObjectId(params.sourcePublicationId);

  const sourcePub = await StockPublication.findOne({
    _id: sourceId,
    tenantId: tid,
  }).lean();

  if (!sourcePub) {
    throw new ApiError(404, "Publication snapshot not found", "PUBLICATION_NOT_FOUND");
  }

  const sourceItems = await StockPublicationItem.find({
    tenantId: tid,
    publicationId: sourceId,
  }).lean();

  const newPub = await withOptionalTransaction(async (session) => {
    const latest = await StockPublication.findOne({ tenantId: tid })
      .sort({ version: -1 })
      .select("version")
      .session(session)
      .lean();
    const nextVersion = (latest?.version ?? 0) + 1;

    await StockPublication.updateMany(
      { tenantId: tid, status: "active" },
      { $set: { status: "superseded" } },
      session ? { session } : undefined
    );

    const [created] = await StockPublication.create(
      [
        {
          tenantId: tid,
          version: nextVersion,
          status: "active",
          publishedBy: toObjectId(params.userId),
          publishedByName: params.userName,
          publishedAt: new Date(),
          itemCount: sourceItems.length,
          inStockCount: sourceItems.filter(
            (i) => i.availability === "in_stock" || i.availability === "low_stock"
          ).length,
          notes:
            params.notes ||
            `Rolled back from published snapshot v${sourcePub.version}`,
          sourcePublicationId: sourcePub._id,
          categories: sourcePub.categories,
        },
      ],
      session ? { session } : undefined
    );

    if (!created) {
      throw new ApiError(500, "Failed to rollback publication", "ROLLBACK_FAILED");
    }

    if (sourceItems.length > 0) {
      await StockPublicationItem.insertMany(
        sourceItems.map((item) => ({
          tenantId: tid,
          publicationId: created._id,
          medicineId: item.medicineId,
          name: item.name,
          brandName: item.brandName,
          genericName: item.genericName,
          manufacturer: item.manufacturer,
          strength: item.strength,
          dosageForm: item.dosageForm,
          packSize: item.packSize,
          category: item.category,
          availability: item.availability,
          publicPrice: item.publicPrice,
          priceCategory: item.priceCategory,
          disclosedPurchasePrice: item.disclosedPurchasePrice,
        })),
        session ? { session } : {}
      );
    }

    await Tenant.updateOne(
      { _id: tid },
      {
        $set: {
          activePublicationId: created._id,
          lastPublishedAt: created.publishedAt,
        },
      },
      session ? { session } : undefined
    );

    return created;
  });

  await recordAuditLog({
    tenantId: params.tenantId,
    userId: params.userId,
    userEmail: params.userEmail,
    action: "publication.rollback",
    resource: "stockPublications",
    resourceId: String(newPub._id),
    after: {
      newVersion: newPub.version,
      rolledBackFromVersion: sourcePub.version,
    },
  });

  return newPub;
}

/**
 * Queries ONLY the active immutable published snapshot for a tenant.
 * Never reads from Medicine or InternalStockRecord.
 */
export async function getPublicCatalogueForTenant(params: {
  tenantId: string;
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}) {
  await connectDB();
  const tid = toObjectId(params.tenantId);
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 24));
  const skip = (page - 1) * limit;

  const tenant = await Tenant.findById(tid)
    .select("activePublicationId lastPublishedAt")
    .lean();

  if (!tenant?.activePublicationId) {
    return {
      publication: null,
      items: [] as Partial<IStockPublicationItem>[],
      categories: [] as string[],
      total: 0,
      page,
      limit,
      totalPages: 0,
      isStale: true,
    };
  }

  const publication = await StockPublication.findOne({
    _id: tenant.activePublicationId,
    tenantId: tid,
  })
    .select("version publishedAt publishedByName itemCount inStockCount categories notes")
    .lean();

  if (!publication) {
    return {
      publication: null,
      items: [] as Partial<IStockPublicationItem>[],
      categories: [] as string[],
      total: 0,
      page,
      limit,
      totalPages: 0,
      isStale: true,
    };
  }

  const query: Record<string, unknown> = {
    tenantId: tid,
    publicationId: publication._id,
  };

  if (params.category && params.category !== "all") {
    query.category = params.category;
  }

  if (params.search && params.search.trim()) {
    const safe = escapeRegex(params.search.trim().slice(0, 100));
    query.$or = [
      { name: { $regex: safe, $options: "i" } },
      { genericName: { $regex: safe, $options: "i" } },
      { brandName: { $regex: safe, $options: "i" } },
      { manufacturer: { $regex: safe, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    StockPublicationItem.find(query)
      .select(
        "_id name brandName genericName manufacturer strength dosageForm packSize category availability publicPrice priceCategory disclosedPurchasePrice"
      )
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StockPublicationItem.countDocuments(query),
  ]);

  const staleDays = getEnv().STALE_PUBLICATION_DAYS;
  return {
    publication: {
      id: String(publication._id),
      version: publication.version,
      publishedAt: publication.publishedAt,
      publishedByName: publication.publishedByName,
      itemCount: publication.itemCount,
      inStockCount: publication.inStockCount,
      notes: publication.notes || "",
    },
    items,
    categories: publication.categories || [],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    isStale: isStalePublication(publication.publishedAt, staleDays),
  };
}
