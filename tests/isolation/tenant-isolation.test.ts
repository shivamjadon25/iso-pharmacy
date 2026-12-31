import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { scopedFilter } from "@/lib/tenant/context";
import { updateInternalStockAtomic } from "@/lib/services/inventory";
import {
  getPublicCatalogueForTenant,
  publishStockSnapshot,
  rollbackToPublication,
} from "@/lib/services/publication";
import { resolveTenantByHost } from "@/lib/tenant/resolve";
import {
  Domain,
  InternalStockRecord,
  Medicine,
  StockPublication,
  Tenant,
  User,
} from "@/models";

/**
 * RELEASE-BLOCKING MULTI-TENANT ISOLATION TEST SUITE
 * Proves Tenant A cannot read, modify, delete, publish, rollback, or search Tenant B's data,
 * and proves internal stock never leaks directly to public pharmacy websites.
 */
describe("Release-Blocking Tenant Isolation & Snapshot Immutability", () => {
  let mongod: MongoMemoryServer;
  let tenantAId: string;
  let tenantBId: string;
  let userAId: string;
  let userBId: string;
  let medAId: string;
  let medBId: string;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    await mongoose.connect(mongod.getUri());

    const [userA, userB] = await Promise.all([
      User.create({
        name: "Owner A",
        email: "ownera@test.local",
        passwordHash: "scrypt$16384$8$1$aa$bb",
        status: "active",
      }),
      User.create({
        name: "Owner B",
        email: "ownerb@test.local",
        passwordHash: "scrypt$16384$8$1$aa$bb",
        status: "active",
      }),
    ]);
    userAId = String(userA._id);
    userBId = String(userB._id);

    const [tenantA, tenantB] = await Promise.all([
      Tenant.create({
        name: "Pharmacy A",
        slug: "pharmacy-a",
        pharmacyType: "retail",
        status: "active",
      }),
      Tenant.create({
        name: "Pharmacy B",
        slug: "pharmacy-b",
        pharmacyType: "hospital",
        status: "active",
      }),
    ]);
    tenantAId = String(tenantA._id);
    tenantBId = String(tenantB._id);

    const [medA, medB] = await Promise.all([
      Medicine.create({
        tenantId: tenantA._id,
        sku: "SAME-SKU-01",
        name: "Tenant A Paracetamol",
        category: "Fever",
        publicPrice: 30,
        internalPurchasePrice: 12,
        supplierName: "SECRET SUPPLIER A",
        internalNotes: "PRIVATE NOTE A",
        publishable: true,
      }),
      Medicine.create({
        tenantId: tenantB._id,
        sku: "SAME-SKU-01", // Tenant-scoped unique SKU allowed across tenants
        name: "Tenant B Antibiotic",
        category: "Antibiotics",
        publicPrice: 250,
        internalPurchasePrice: 140,
        supplierName: "SECRET SUPPLIER B",
        internalNotes: "PRIVATE NOTE B",
        publishable: true,
      }),
    ]);
    medAId = String(medA._id);
    medBId = String(medB._id);

    await updateInternalStockAtomic({
      tenantId: tenantAId,
      medicineId: medAId,
      userId: userAId,
      quantity: 50,
    });
    await updateInternalStockAtomic({
      tenantId: tenantBId,
      medicineId: medBId,
      userId: userBId,
      quantity: 100,
    });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it("overrides attacker-supplied tenantId in scopedFilter", () => {
    const filter = scopedFilter(tenantAId, {
      tenantId: new mongoose.Types.ObjectId(tenantBId),
      sku: "SAME-SKU-01",
    });
    expect(String(filter.tenantId)).toBe(tenantAId);
  });

  it("prevents Tenant A from reading, modifying, or deleting Tenant B medicines (IDOR)", async () => {
    const readAttempt = await Medicine.findOne(
      scopedFilter(tenantAId, { _id: new mongoose.Types.ObjectId(medBId) })
    );
    expect(readAttempt).toBeNull();

    const updateAttempt = await Medicine.findOneAndUpdate(
      scopedFilter(tenantAId, { _id: new mongoose.Types.ObjectId(medBId) }),
      { $set: { name: "HACKED" } }
    );
    expect(updateAttempt).toBeNull();

    const deleteAttempt = await Medicine.findOneAndDelete(
      scopedFilter(tenantAId, { _id: new mongoose.Types.ObjectId(medBId) })
    );
    expect(deleteAttempt).toBeNull();

    const intactB = await Medicine.findById(medBId).lean();
    expect(intactB?.name).toBe("Tenant B Antibiotic");
  });

  it("isolates internal stock records per tenant", async () => {
    const tenantBStocks = await InternalStockRecord.find(
      scopedFilter(tenantAId, { medicineId: new mongoose.Types.ObjectId(medBId) })
    );
    expect(tenantBStocks).toHaveLength(0);
  });

  it("separates internal stock from public snapshot & hides private fields", async () => {
    // Before publishing, public catalogue must be empty even though internal stock exists
    const beforePub = await getPublicCatalogueForTenant({ tenantId: tenantAId });
    expect(beforePub.publication).toBeNull();
    expect(beforePub.items).toHaveLength(0);

    // Publish v1 for Tenant A
    const pub1 = await publishStockSnapshot({
      tenantId: tenantAId,
      userId: userAId,
      userName: "Owner A",
      notes: "Initial snapshot",
    });
    expect(pub1.version).toBe(1);

    // Update internal stock to 0 AFTER publishing — public site MUST remain in_stock from v1!
    await updateInternalStockAtomic({
      tenantId: tenantAId,
      medicineId: medAId,
      userId: userAId,
      quantity: 0,
    });

    const publicAfterInternalChange = await getPublicCatalogueForTenant({
      tenantId: tenantAId,
    });
    expect(publicAfterInternalChange.publication?.version).toBe(1);
    expect(publicAfterInternalChange.items).toHaveLength(1);
    expect(publicAfterInternalChange.items[0]?.availability).toBe("in_stock");

    // Verify private fields NEVER appear in public snapshot payload
    const serialized = JSON.stringify(publicAfterInternalChange.items[0]);
    expect(serialized).not.toContain("SECRET SUPPLIER A");
    expect(serialized).not.toContain("PRIVATE NOTE A");
    expect(serialized).not.toContain("internalPurchasePrice");
  });

  it("keeps historical snapshots immutable on publish & rollback, and blocks cross-tenant rollback", async () => {
    const pub2 = await publishStockSnapshot({
      tenantId: tenantAId,
      userId: userAId,
      userName: "Owner A",
      notes: "After stockout",
    });
    expect(pub2.version).toBe(2);

    const catV2 = await getPublicCatalogueForTenant({ tenantId: tenantAId });
    expect(catV2.items[0]?.availability).toBe("out_of_stock");

    // Cross-tenant rollback attempt: Tenant B tries to rollback using Tenant A's snapshot ID
    await expect(
      rollbackToPublication({
        tenantId: tenantBId,
        sourcePublicationId: String(pub2._id),
        userId: userBId,
        userName: "Owner B",
      })
    ).rejects.toThrow();

    // Valid rollback by Tenant A to v1 creates NEW immutable snapshot v3
    const pub1 = await StockPublication.findOne({
      tenantId: new mongoose.Types.ObjectId(tenantAId),
      version: 1,
    }).lean();
    expect(pub1).toBeTruthy();

    const pub3 = await rollbackToPublication({
      tenantId: tenantAId,
      sourcePublicationId: String(pub1!._id),
      userId: userAId,
      userName: "Owner A",
    });
    expect(pub3.version).toBe(3);

    const catV3 = await getPublicCatalogueForTenant({ tenantId: tenantAId });
    expect(catV3.items[0]?.availability).toBe("in_stock");

    // Verify all 3 historical snapshots exist
    const count = await StockPublication.countDocuments({
      tenantId: new mongoose.Types.ObjectId(tenantAId),
    });
    expect(count).toBe(3);
  });

  it("prevents cross-tenant search leakage", async () => {
    const searchA = await getPublicCatalogueForTenant({
      tenantId: tenantAId,
      search: "Antibiotic",
    });
    expect(searchA.items).toHaveLength(0);
  });

  it("rejects unverified custom domains during host resolution", async () => {
    await Domain.create({
      tenantId: new mongoose.Types.ObjectId(tenantAId),
      hostname: "unverified-pharmacy.in",
      type: "custom",
      status: "pending",
      verificationToken: "tok-123",
    });
    const resolvedPending = await resolveTenantByHost("unverified-pharmacy.in");
    expect(resolvedPending).toBeNull();

    await Domain.updateOne(
      { hostname: "unverified-pharmacy.in" },
      { $set: { status: "verified", verifiedAt: new Date() } }
    );
    const resolvedVerified = await resolveTenantByHost("unverified-pharmacy.in");
    expect(String(resolvedVerified?._id)).toBe(tenantAId);
  });
});
