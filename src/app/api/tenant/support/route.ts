import { NextRequest, NextResponse } from "next/server";
import { connectDB, toObjectId } from "@/lib/db";
import { requireTenantContext, scopedFilter } from "@/lib/tenant/context";
import { supportTicketSchema } from "@/lib/validators";
import { handleApiError, verifySameOrigin } from "@/lib/security/http";
import { Invoice, Payment, Subscription, SubscriptionPlan, SupportTicket } from "@/models";

export async function GET(req: NextRequest) {
  try {
    const mode = req.nextUrl.searchParams.get("type") || "support";
    await connectDB();

    if (mode === "billing") {
      const ctx = await requireTenantContext(req, "billing:view");
      const [subscription, plans, payments, invoices] = await Promise.all([
        Subscription.findOne(scopedFilter(ctx.activeTenantId, {}))
          .sort({ createdAt: -1 })
          .lean(),
        SubscriptionPlan.find({ isActive: true }).sort({ monthlyPriceInr: 1 }).lean(),
        Payment.find(scopedFilter(ctx.activeTenantId, {}))
          .sort({ createdAt: -1 })
          .limit(20)
          .lean(),
        Invoice.find(scopedFilter(ctx.activeTenantId, {}))
          .sort({ issuedAt: -1 })
          .limit(20)
          .lean(),
      ]);
      return NextResponse.json({ subscription, plans, payments, invoices });
    }

    const ctx = await requireTenantContext(req, "support:view");
    const tickets = await SupportTicket.find(scopedFilter(ctx.activeTenantId, {}))
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return NextResponse.json({ tickets });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    verifySameOrigin(req);
    const ctx = await requireTenantContext(req, "support:create");
    const data = supportTicketSchema.parse(await req.json());
    await connectDB();

    const ticket = await SupportTicket.create({
      tenantId: toObjectId(ctx.activeTenantId),
      createdBy: toObjectId(ctx.userId),
      subject: data.subject,
      message: data.message,
      priority: data.priority,
      status: "open",
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
