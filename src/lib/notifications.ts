import { Notification } from "@/models";
import { toObjectId } from "@/lib/db";

export interface NotificationPayload {
  tenantId?: string | null;
  userId?: string | null;
  event: string;
  title: string;
  message: string;
  emailTo?: string;
}

export async function createNotification(payload: NotificationPayload): Promise<void> {
  await Notification.create({
    tenantId: payload.tenantId ? toObjectId(payload.tenantId) : null,
    userId: payload.userId ? toObjectId(payload.userId) : null,
    channel: "in_app",
    event: payload.event,
    title: payload.title,
    message: payload.message,
  });

  if (payload.emailTo) {
    await sendEmail({
      to: payload.emailTo,
      subject: payload.title,
      text: payload.message,
    });
  }
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  const provider = process.env.EMAIL_PROVIDER || "console";
  if (provider === "resend" && process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "noreply@isomorphic.in",
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
    }).catch((err) => {
      console.error("[EMAIL_SEND_ERROR]", err instanceof Error ? err.message : "Failed");
    });
    return;
  }

  if (process.env.NODE_ENV !== "test") {
    console.info(`[EMAIL:CONSOLE] To=${params.to} Subject="${params.subject}"`);
  }
}
