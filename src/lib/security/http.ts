import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, message: string, code = "API_ERROR", details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getClientIp(req?: NextRequest | Request): string {
  if (!req) return "unknown";
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export function verifySameOrigin(req: NextRequest | Request): void {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  const origin = req.headers.get("origin");
  if (!origin) return; // Non-browser clients / tests

  const allowedHosts = new Set<string>();
  const host = req.headers.get("host");
  if (host) allowedHosts.add(host.trim().toLowerCase());

  const forwardedHost = req.headers.get("x-forwarded-host");
  if (forwardedHost) {
    for (const part of forwardedHost.split(",")) {
      const h = part.trim().toLowerCase();
      if (h) allowedHosts.add(h);
    }
  }

  if ("nextUrl" in req && req.nextUrl?.host) {
    allowedHosts.add(req.nextUrl.host.trim().toLowerCase());
  }

  if (allowedHosts.size === 0) return;

  try {
    const originHost = new URL(origin).host.trim().toLowerCase();
    if (!allowedHosts.has(originHost)) {
      throw new ApiError(403, "Cross-origin request rejected", "CSRF_REJECTED");
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(403, "Invalid request origin", "CSRF_INVALID_ORIGIN");
  }
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof ApiError) {
    return NextResponse.json(
      {
        error: err.message,
        code: err.code,
        ...(err.details ? { details: err.details } : {}),
      },
      { status: err.status }
    );
  }

  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed",
        code: "VALIDATION_ERROR",
        details: err.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const mongoCode = (err as { code?: number })?.code;
  if (mongoCode === 11000) {
    return NextResponse.json(
      {
        error: "A record with this unique value already exists.",
        code: "DUPLICATE_KEY",
      },
      { status: 409 }
    );
  }

  console.error("[API_ERROR]", err instanceof Error ? err.message : "Unknown error");
  return NextResponse.json(
    {
      error: "An unexpected internal error occurred.",
      code: "INTERNAL_ERROR",
    },
    { status: 500 }
  );
}
