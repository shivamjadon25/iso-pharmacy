import { connectDB } from "@/lib/db";
import { hashPassword } from "@/lib/security/password";
import { generateOpaqueToken } from "@/lib/security/crypto";
import { publishStockSnapshot } from "@/lib/services/publication";
import { updateInternalStockAtomic } from "@/lib/services/inventory";
import {
  BUILT_IN_TEMPLATES,
  DEFAULT_PLAN_DEFINITIONS,
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSIONS,
} from "@/lib/constants";
import {
  ComplianceRequirement,
  Domain,
  Licence,
  Medicine,
  Permission,
  Pharmacist,
  PharmacyDetails,
  Role,
  Subscription,
  SubscriptionPlan,
  Template,
  Tenant,
  TenantSettings,
  TenantUser,
  User,
} from "@/models";

const UP_COMPLIANCE_RULES = [
  {
    key: "drug_licence_details",
    title: "Drug Licence Details",
    description: "Drug licence number, type (e.g., Form 20/21), holder name, and issuing authority.",
    appliesTo: ["retail", "hospital"],
    state: "Uttar Pradesh",
    fieldType: "document",
    isRequired: true,
    isPublicDisplay: true,
    enabled: true,
    sourceReference: "Drugs and Cosmetics Act, 1940 & Rules: verify exact display rules with Agra Drug Inspector.",
    requiresOfficialConfirmation: true,
    sortOrder: 1,
  },
  {
    key: "pharmacist_registration",
    title: "Registered Pharmacist Details",
    description: "Responsible pharmacist name, registration number, and Pharmacy Council details.",
    appliesTo: ["retail", "hospital"],
    state: "Uttar Pradesh",
    fieldType: "text",
    isRequired: true,
    isPublicDisplay: true,
    enabled: true,
    sourceReference: "Pharmacy Act / UP Pharmacy Council: obtain DPDP consent before public display.",
    requiresOfficialConfirmation: true,
    sortOrder: 2,
  },
  {
    key: "pharmacist_photograph",
    title: "Pharmacist Photograph Display",
    description: "Optional pharmacist photograph where required by applicable state directions and with consent.",
    appliesTo: ["retail", "hospital"],
    state: "Uttar Pradesh",
    fieldType: "document",
    isRequired: false,
    isPublicDisplay: false,
    enabled: true,
    sourceReference: "Confirm exact applicability with UP FSDA / Agra Drug Inspector.",
    requiresOfficialConfirmation: true,
    sortOrder: 3,
  },
  {
    key: "public_stock_publication",
    title: "Periodic Public Stock Publication",
    description: "Formal published snapshot with timestamp and weekly publication reminder.",
    appliesTo: ["retail", "hospital"],
    state: "Uttar Pradesh",
    fieldType: "boolean",
    isRequired: false,
    isPublicDisplay: true,
    enabled: true,
    sourceReference: "Confirm exact format and frequency directly with local authorities before scaling.",
    requiresOfficialConfirmation: true,
    sortOrder: 4,
  },
  {
    key: "hospital_price_disclosure",
    title: "Hospital Pharmacy Price Disclosure Fields",
    description: "Configurable hospital-specific public disclosure fields (manufacturer, brand, generic, pack, patient price, etc.).",
    appliesTo: ["hospital"],
    state: "Uttar Pradesh",
    fieldType: "price_fields",
    isRequired: false,
    isPublicDisplay: false,
    enabled: true,
    sourceReference: "Keep configurable until exact institutional obligations are verified in writing.",
    requiresOfficialConfirmation: true,
    sortOrder: 5,
  },
];

async function seed() {
  await connectDB();
  console.log("Seeding IsoPharmacy database...");

  // 1. Permissions & Roles
  for (const key of PERMISSIONS) {
    const group = key.split(":")[0] || "general";
    await Permission.updateOne(
      { key },
      { $setOnInsert: { key, group, description: `Allows ${key}` } },
      { upsert: true }
    );
  }
  for (const [roleKey, perms] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    await Role.updateOne(
      { key: roleKey },
      {
        $set: {
          name: roleKey.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          permissions: perms,
          isSystem: true,
        },
      },
      { upsert: true }
    );
  }

  // 2. Templates
  for (let i = 0; i < BUILT_IN_TEMPLATES.length; i++) {
    const tpl = BUILT_IN_TEMPLATES[i]!;
    await Template.updateOne(
      { key: tpl.key },
      { $set: { ...tpl, enabled: true, sortOrder: i + 1 } },
      { upsert: true }
    );
  }

  // 3. Subscription Plans
  for (const plan of DEFAULT_PLAN_DEFINITIONS) {
    await SubscriptionPlan.updateOne(
      { key: plan.key },
      { $set: { ...plan, isActive: true } },
      { upsert: true }
    );
  }

  // 4. Compliance Requirements
  for (const rule of UP_COMPLIANCE_RULES) {
    await ComplianceRequirement.updateOne(
      { key: rule.key },
      { $setOnInsert: rule },
      { upsert: true }
    );
  }

  // 5. Super Admin
  const adminEmail = (process.env.SEED_SUPER_ADMIN_EMAIL || "admin@isomorphic.in").toLowerCase();
  const adminPass = process.env.SEED_SUPER_ADMIN_PASSWORD || "Admin!ChangeMe123";
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: process.env.SEED_SUPER_ADMIN_NAME || "Platform Super Admin",
      email: adminEmail,
      passwordHash: await hashPassword(adminPass),
      isSuperAdmin: true,
      status: "active",
      emailVerified: true,
    });
    console.log(`  ✓ Created Super Admin: ${adminEmail}`);
  }

  // 6. Demo Retail Pharmacy
  if (!(await Tenant.exists({ slug: "sharma-medical-agra" }))) {
    const owner = await User.create({
      name: "Rajesh Sharma",
      email: "owner@sharmamedical.demo",
      passwordHash: await hashPassword("DemoOwner!1234"),
      isSuperAdmin: false,
      status: "active",
      emailVerified: true,
    });
    const tenant = await Tenant.create({
      name: "Sharma Medical Store",
      slug: "sharma-medical-agra",
      pharmacyType: "retail",
      status: "active",
      onboardingStep: 5,
      onboardingCompleted: true,
      createdBy: owner._id,
    });
    await TenantUser.create({ tenantId: tenant._id, userId: owner._id, role: "pharmacy_owner", status: "active" });
    await PharmacyDetails.create({
      tenantId: tenant._id,
      pharmacyName: "Sharma Medical Store",
      legalBusinessName: "Sharma Medical Enterprises",
      ownerName: "Rajesh Sharma",
      email: "owner@sharmamedical.demo",
      phone: "+91 98370 00001",
      whatsappNumber: "919837000001",
      addressLine1: "Shop 12, Sanjay Place Market",
      city: "Agra",
      district: "Agra",
      state: "Uttar Pradesh",
      pinCode: "282002",
      description: "Neighborhood retail pharmacy in Agra offering transparent published medicine availability.",
    });
    await TenantSettings.create({
      tenantId: tenant._id,
      templateKey: "modern-pharmacy",
      websiteTitle: "Sharma Medical Store, Agra",
      heroHeadline: "Trusted Community Pharmacy in Sanjay Place",
      primaryColor: "#047857",
      secondaryColor: "#065f46",
    });
    await Domain.create({
      tenantId: tenant._id,
      hostname: `sharma-medical-agra.${(process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in").toLowerCase()}`,
      type: "subdomain",
      status: "verified",
      isPrimary: true,
      verificationToken: generateOpaqueToken(12),
      sslStatus: "active",
      verifiedAt: new Date(),
    });
    await Licence.create({
      tenantId: tenant._id,
      licenceNumber: "UP-AGR-20B-DEMO01",
      licenceType: "Form 20 / 21 Retail",
      holderName: "Rajesh Sharma",
      verificationStatus: "verified",
      isPubliclyVisible: true,
    });
    await Pharmacist.create({
      tenantId: tenant._id,
      fullName: "Amit Verma, B.Pharm",
      registrationNumber: "UPPC-DEMO-4521",
      publicDisplayConsent: true,
      consentRecordedAt: new Date(),
      verificationStatus: "verified",
      isPrimary: true,
    });
    await Subscription.create({
      tenantId: tenant._id,
      planKey: "standard",
      billingCycle: "monthly",
      status: "active",
      amountInr: 499,
      currentPeriodEnd: new Date(Date.now() + 30 * 86400 * 1000),
      provider: "manual",
    });

    const retailMeds = [
      { sku: "PAR500", name: "Paracetamol 500mg", genericName: "Paracetamol", brandName: "Calpol", manufacturer: "GSK", strength: "500mg", packSize: "15 Tablets", category: "Pain & Fever", publicPrice: 32, internalPurchasePrice: 21, qty: 120 },
      { sku: "CET10", name: "Cetirizine 10mg", genericName: "Cetirizine HCl", brandName: "Cetzine", manufacturer: "Dr. Reddy's", strength: "10mg", packSize: "10 Tablets", category: "Allergy", publicPrice: 22, internalPurchasePrice: 14, qty: 45 },
      { sku: "ORS21", name: "ORS Electrolyte Sachet", genericName: "Oral Rehydration Salts", brandName: "Electral", manufacturer: "FDC", strength: "21.8g", packSize: "1 Sachet", category: "Hydration", publicPrice: 23, internalPurchasePrice: 15, qty: 8 },
    ];
    for (const m of retailMeds) {
      const med = await Medicine.create({
        tenantId: tenant._id,
        sku: m.sku,
        name: m.name,
        genericName: m.genericName,
        brandName: m.brandName,
        manufacturer: m.manufacturer,
        strength: m.strength,
        packSize: m.packSize,
        category: m.category,
        publicPrice: m.publicPrice,
        internalPurchasePrice: m.internalPurchasePrice,
        supplierName: "Private Distributor Ltd",
        internalNotes: "CONFIDENTIAL INTERNAL NOTE",
        publishable: true,
      });
      await updateInternalStockAtomic({
        tenantId: String(tenant._id),
        medicineId: String(med._id),
        userId: String(owner._id),
        quantity: m.qty,
        movementType: "initial",
      });
    }
    await publishStockSnapshot({
      tenantId: String(tenant._id),
      userId: String(owner._id),
      userName: owner.name,
      notes: "Initial pilot published snapshot",
    });
    console.log("  ✓ Seeded Retail Demo: /sites/sharma-medical-agra");
  }

  // 7. Demo Hospital Pharmacy
  if (!(await Tenant.exists({ slug: "city-hospital-pharmacy" }))) {
    const owner = await User.create({
      name: "Dr. Neha Gupta",
      email: "owner@cityhospital.demo",
      passwordHash: await hashPassword("DemoHosp!1234"),
      isSuperAdmin: false,
      status: "active",
      emailVerified: true,
    });
    const tenant = await Tenant.create({
      name: "City Care Hospital Pharmacy",
      slug: "city-hospital-pharmacy",
      pharmacyType: "hospital",
      status: "active",
      onboardingStep: 5,
      onboardingCompleted: true,
      createdBy: owner._id,
    });
    await TenantUser.create({ tenantId: tenant._id, userId: owner._id, role: "pharmacy_owner", status: "active" });
    await PharmacyDetails.create({
      tenantId: tenant._id,
      pharmacyName: "City Care Hospital Pharmacy",
      legalBusinessName: "City Care Healthcare Trust",
      ownerName: "Dr. Neha Gupta",
      email: "owner@cityhospital.demo",
      phone: "+91 562 400 0002",
      whatsappNumber: "919837000002",
      addressLine1: "MG Road, Institutional Block",
      city: "Agra",
      district: "Agra",
      state: "Uttar Pradesh",
      pinCode: "282001",
      hospitalName: "City Care Multi-Speciality Hospital",
      hospitalDepartment: "Central OPD & IPD Pharmacy",
      hospitalRegistrationDetails: "UP-HOSP-DEMO-092",
    });
    await TenantSettings.create({
      tenantId: tenant._id,
      templateKey: "hospital-professional",
      websiteTitle: "City Care Hospital Pharmacy",
      heroHeadline: "Central Institutional Pharmacy Services",
      primaryColor: "#1d4ed8",
      secondaryColor: "#1e3a8a",
    });
    await Domain.create({
      tenantId: tenant._id,
      hostname: `city-hospital-pharmacy.${(process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in").toLowerCase()}`,
      type: "subdomain",
      status: "verified",
      isPrimary: true,
      verificationToken: generateOpaqueToken(12),
      sslStatus: "active",
      verifiedAt: new Date(),
    });
    await Subscription.create({
      tenantId: tenant._id,
      planKey: "premium",
      billingCycle: "annual",
      status: "active",
      amountInr: 7990,
      currentPeriodEnd: new Date(Date.now() + 365 * 86400 * 1000),
      provider: "manual",
    });

    const med = await Medicine.create({
      tenantId: tenant._id,
      sku: "AMOX625",
      name: "Amoxicillin + Clavulanic Acid 625mg",
      genericName: "Amoxicillin / Clavulanate",
      brandName: "Augmentin",
      manufacturer: "GSK",
      strength: "625mg",
      packSize: "10 Tablets",
      category: "Institutional Essentials",
      publicPrice: 204,
      priceCategory: "Patient MRP",
      internalPurchasePrice: 138,
      publishable: true,
    });
    await updateInternalStockAtomic({
      tenantId: String(tenant._id),
      medicineId: String(med._id),
      userId: String(owner._id),
      quantity: 250,
      movementType: "initial",
    });
    await publishStockSnapshot({
      tenantId: String(tenant._id),
      userId: String(owner._id),
      userName: owner.name,
      notes: "Initial hospital institutional snapshot",
    });
    console.log("  ✓ Seeded Hospital Demo: /sites/city-hospital-pharmacy");
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
