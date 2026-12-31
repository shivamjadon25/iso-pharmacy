import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { RESERVED_SUBDOMAINS } from "@/lib/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugifySubdomain(input: string): string {
  const raw = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  if (!raw || RESERVED_SUBDOMAINS.has(raw)) {
    return `${raw || "pharmacy"}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return raw;
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Deterministic IST timestamp formatter identical on Node.js SSR and all browsers
 * (avoids en-IN ICU hydration mismatches like "at 7:48 AM" vs ", 7:48 am").
 */
export function formatDateTime(date?: Date | string | null): string {
  if (!date) return "Never";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Invalid date";

  // Shift to IST (UTC + 5h30m) deterministically without locale separator drift
  const ist = new Date(d.getTime() + 330 * 60 * 1000);
  const day = ist.getUTCDate();
  const month = MONTHS_SHORT[ist.getUTCMonth()] ?? "";
  const year = ist.getUTCFullYear();
  let hours = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;

  return `${day} ${month} ${year}, ${hours}:${minutes} ${period}`;
}

export function isStalePublication(
  publishedAt?: Date | string | null,
  staleDays = 7
): boolean {
  if (!publishedAt) return true;
  const d = typeof publishedAt === "string" ? new Date(publishedAt) : publishedAt;
  if (Number.isNaN(d.getTime())) return true;
  const diffMs = Date.now() - d.getTime();
  return diffMs > staleDays * 24 * 60 * 60 * 1000;
}

export function safeExternalUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function safeHexColor(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim())
    ? color.trim()
    : fallback;
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

export function getPublicSiteUrl(slug: string, customDomain?: string | null): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const baseDomain = process.env.PLATFORM_BASE_DOMAIN || "isomorphic.in";
  const protocol = process.env.PLATFORM_PROTOCOL || "https";

  if (customDomain) {
    return `${protocol}://${customDomain}`;
  }
  if (appUrl.includes("localhost") || appUrl.includes("127.0.0.1")) {
    return `${appUrl.replace(/\/$/, "")}/sites/${slug}`;
  }
  return `${protocol}://${slug}.${baseDomain}`;
}

export function parsePagination(searchParams: URLSearchParams) {
  const pageRaw = Number.parseInt(searchParams.get("page") || "1", 10);
  const limitRaw = Number.parseInt(searchParams.get("limit") || "20", 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit =
    Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : 20;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/**
 * Extracts a human-readable error message and per-field error map from API responses
 * (including Zod VALIDATION_ERROR { details: { field: ["msg"] } }).
 */
export function extractApiError(
  payload: unknown,
  fallback = "Something went wrong. Please try again."
): { message: string; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};
  if (!payload || typeof payload !== "object") {
    return { message: fallback, fieldErrors };
  }
  const obj = payload as {
    error?: string;
    details?: Record<string, string[] | undefined>;
  };

  if (obj.details && typeof obj.details === "object") {
    for (const [k, msgs] of Object.entries(obj.details)) {
      if (Array.isArray(msgs) && msgs[0]) {
        fieldErrors[k] = msgs[0];
      }
    }
  }

  const firstFieldMsg = Object.values(fieldErrors)[0];
  return {
    message: firstFieldMsg || obj.error || fallback,
    fieldErrors,
  };
}
