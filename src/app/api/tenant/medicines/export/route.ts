import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { handleApiError } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { InternalStockRecord, Medicine } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireTenantContext(req, "medicines:export");
    await connectDB();

    const [medicines, stocks] = await Promise.all([
      Medicine.find(scopedFilter(ctx.activeTenantId, { archived: false }))
        .sort({ name: 1 })
        .lean(),
      InternalStockRecord.find(scopedFilter(ctx.activeTenantId, {})).lean(),
    ]);

    const stockMap = new Map(stocks.map((s) => [String(s.medicineId), s]));

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Medicines");
    sheet.columns = [
      { header: "SKU", key: "sku", width: 18 },
      { header: "Medicine Name", key: "name", width: 32 },
      { header: "Brand Name", key: "brandName", width: 22 },
      { header: "Generic Name", key: "genericName", width: 26 },
      { header: "Manufacturer", key: "manufacturer", width: 24 },
      { header: "Strength", key: "strength", width: 14 },
      { header: "Dosage Form", key: "dosageForm", width: 14 },
      { header: "Pack Size", key: "packSize", width: 14 },
      { header: "Category", key: "category", width: 18 },
      { header: "Quantity", key: "quantity", width: 10 },
      { header: "Availability", key: "availability", width: 16 },
      { header: "Public Price", key: "publicPrice", width: 14 },
      { header: "Purchase Price", key: "internalPurchasePrice", width: 15 },
      { header: "Batch Number", key: "batchNumber", width: 16 },
      { header: "Publishable", key: "publishable", width: 12 },
    ];

    for (const m of medicines) {
      const s = stockMap.get(String(m._id));
      sheet.addRow({
        sku: m.sku,
        name: m.name,
        brandName: m.brandName,
        genericName: m.genericName,
        manufacturer: m.manufacturer,
        strength: m.strength,
        dosageForm: m.dosageForm,
        packSize: m.packSize,
        category: m.category,
        quantity: s?.quantity ?? 0,
        availability: s?.availability ?? "out_of_stock",
        publicPrice: m.publicPrice ?? "",
        internalPurchasePrice: m.internalPurchasePrice ?? "",
        batchNumber: s?.batchNumber || m.batchNumber || "",
        publishable: m.publishable ? "Yes" : "No",
      });
    }

    const arrayBuffer = await workbook.xlsx.writeBuffer();

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "medicine.excel_export",
      resource: "medicines",
      after: { exportedCount: medicines.length },
    });

    return new NextResponse(Buffer.from(arrayBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="pharmacy-medicines.xlsx"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
