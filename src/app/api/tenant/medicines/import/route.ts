import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { updateInternalStockAtomic } from "@/lib/services/inventory";
import { getTenantPlan } from "@/lib/services/plan-guard";
import { ApiError, handleApiError, verifySameOrigin } from "@/lib/security/http";
import { recordAuditLog } from "@/lib/audit";
import { Medicine } from "@/models";

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "medicines:import");

    await connectDB();
    const plan = await getTenantPlan(ctx.activeTenantId);
    if (!plan.excelAllowed) {
      throw new ApiError(
        403,
        `Excel import requires the Standard or Hospital Pharmacy plan (currently on ${plan.name}).`,
        "PLAN_UPGRADE_REQUIRED"
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new ApiError(400, "Please upload an .xlsx file", "MISSING_FILE");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new ApiError(400, "Excel file must be smaller than 5 MB", "FILE_TOO_LARGE");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
    const sheet = workbook.worksheets[0];
    if (!sheet) {
      throw new ApiError(400, "Workbook contains no sheets", "EMPTY_WORKBOOK");
    }

    const headerRow = sheet.getRow(1);
    const headers: Record<string, number> = {};
    headerRow.eachCell((cell, colNumber) => {
      const key = String(cell.value ?? "").trim().toLowerCase();
      if (key) headers[key] = colNumber;
    });

    const getCell = (row: ExcelJS.Row, ...names: string[]): string => {
      for (const n of names) {
        const col = headers[n.toLowerCase()];
        if (col) {
          const val = row.getCell(col).value;
          if (val !== null && val !== undefined) return String(val).trim();
        }
      }
      return "";
    };

    await connectDB();
    let created = 0;
    let updated = 0;
    let skipped = 0;
    const errors: string[] = [];

    const maxRows = Math.min(sheet.rowCount, 2000);
    for (let r = 2; r <= maxRows; r++) {
      const row = sheet.getRow(r);
      const name = getCell(row, "name", "medicine name", "medicine");
      const skuRaw = getCell(row, "sku", "code");
      if (!name) {
        skipped++;
        continue;
      }

      const sku = (skuRaw || `SKU-${name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}-${r}`).toUpperCase();
      const qtyRaw = Number.parseInt(getCell(row, "quantity", "qty", "stock") || "0", 10);
      const priceRaw = Number.parseFloat(getCell(row, "public price", "mrp", "price", "patient price"));
      const purchaseRaw = Number.parseFloat(getCell(row, "purchase price", "cost"));

      try {
        const existing = await Medicine.findOne(
          scopedFilter(ctx.activeTenantId, { sku })
        ).lean();

        const payload = {
          name,
          brandName: getCell(row, "brand", "brand name"),
          genericName: getCell(row, "generic", "generic name", "salt"),
          manufacturer: getCell(row, "manufacturer", "company"),
          strength: getCell(row, "strength"),
          dosageForm: getCell(row, "dosage form", "form") || "Tablet",
          packSize: getCell(row, "pack size", "pack"),
          category: getCell(row, "category") || "General",
          publicPrice: Number.isFinite(priceRaw) ? priceRaw : null,
          internalPurchasePrice: Number.isFinite(purchaseRaw) ? purchaseRaw : null,
          publishable: true,
          archived: false,
          updatedBy: toObjectId(ctx.userId),
        };

        let medId: string;
        if (existing) {
          await Medicine.updateOne(
            scopedFilter(ctx.activeTenantId, { _id: existing._id }),
            { $set: payload }
          );
          medId = String(existing._id);
          updated++;
        } else {
          const med = await Medicine.create({
            tenantId: toObjectId(ctx.activeTenantId),
            sku,
            ...payload,
            createdBy: toObjectId(ctx.userId),
          });
          medId = String(med._id);
          created++;
        }

        if (Number.isFinite(qtyRaw) && qtyRaw >= 0) {
          await updateInternalStockAtomic({
            tenantId: ctx.activeTenantId,
            medicineId: medId,
            userId: ctx.userId,
            quantity: qtyRaw,
            movementType: "import",
            reason: `Excel import (${file.name})`,
          });
        }
      } catch (rowErr) {
        errors.push(`Row ${r}: ${rowErr instanceof Error ? rowErr.message : "Failed"}`);
      }
    }

    await recordAuditLog({
      tenantId: ctx.activeTenantId,
      userId: ctx.userId,
      userEmail: ctx.email,
      action: "medicine.excel_import",
      resource: "medicines",
      after: { created, updated, skipped, errorCount: errors.length },
    });

    return NextResponse.json({ created, updated, skipped, errors: errors.slice(0, 20) });
  } catch (err) {
    return handleApiError(err);
  }
}
