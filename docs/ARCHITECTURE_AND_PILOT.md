# Architecture, MongoDB Schema, Compliance & Pilot Guide

## 1. Multi-Tenant Isolation Strategy (Release-Blocking Priority)

1. **Server-Derived Identity**: Tenant identity for all private dashboard APIs is derived exclusively from the MongoDB-backed session (`iso_session` HTTP-only cookie) + active `tenantUsers` membership (`src/lib/tenant/context.ts`). Client-supplied `tenantId` values are ignored/overridden by `scopedFilter(tenantId, filter)`.
2. **Domain Resolution Hardening**: Public websites validate `Host` headers strictly against regex rules and verified records in the `domains` collection or `<slug>.<PLATFORM_BASE_DOMAIN>` (`src/lib/tenant/resolve.ts`). Pending/unverified custom domains never resolve.
3. **Internal vs. Published Stock Separation**: Public routes (`/sites/[slug]` and `/api/public/[slug]/catalogue`) read **exclusively** from `stockPublications` and `stockPublicationItems`. They never query `medicines` or `internalStockRecords`, preventing leakage of internal purchase prices, supplier names, or private notes.
4. **Immutable Snapshots & Rollback**: Publishing creates a new versioned `stockPublications` document and marks the prior snapshot `superseded`. Rollback clones a historical snapshot owned by the **same tenant** into a new version without mutating past records.
5. **Tenant-Scoped Files & Exports**: Uploads validate MIME types, size limits, and binary magic bytes (`src/lib/storage.ts`). Storage keys live under `tenants/<tenantId>/<purpose>/...` with path-traversal guards. Downloads check `tenantId` before serving.
6. **Cache Isolation**: Public catalogue endpoints emit `Vary: Host, Accept-Encoding` and `X-Tenant-Slug`. Private APIs emit `Cache-Control: private, no-store`.

## 2. MongoDB Collections

| Collection | Purpose | Key Indexes |
|---|---|---|
| `tenants` | Pharmacy accounts, type (`retail`/`hospital`), status, active publication pointer | `slug` (unique), `{status, pharmacyType}` |
| `domains` | Subdomains & custom domains with TXT verification tokens | `hostname` (unique), `{tenantId, isPrimary}` |
| `users` | Global user accounts (scrypt password hashes, encrypted TOTP MFA secrets, lockouts) | `email` (unique) |
| `tenantUsers` | User-to-tenant membership, role, custom/denied permissions | `{tenantId, userId}` (unique) |
| `sessions` | Opaque CSPRNG session tokens (stored SHA-256 hashed) with TTL | `tokenHash` (unique), `expiresAt` (TTL) |
| `roles`, `permissions` | System RBAC definitions | `key` (unique) |
| `templates` | 6 reusable retail & hospital website templates | `key` (unique) |
| `tenantSettings` | Branding, colors, typography, hospital visible price fields, SEO | `tenantId` (unique) |
| `pharmacyDetails` | Address, hours, phone, WhatsApp, maps, hospital department metadata | `tenantId` (unique) |
| `licences` | Drug licences, document refs, verification status | `{tenantId, licenceNumber}` (unique) |
| `pharmacists` | Pharmacist registrations, DPDP public display consent | `{tenantId, registrationNumber}` (unique) |
| `uploadedFiles` | Tenant-scoped file metadata, SHA-256 checksum, provider | `storageKey` (unique), `{tenantId, purpose}` |
| `medicineCategories` | Optional tenant-managed categories | `{tenantId, slug}` (unique) |
| `medicines` | Private master catalogue (SKU unique per tenant) | `{tenantId, sku}` (unique), text index |
| `internalStockRecords` | Private live working stock quantities & batch metadata | `{tenantId, medicineId}` (unique) |
| `stockMovements` | Append-only internal stock movement ledger | `{tenantId, medicineId, createdAt}` |
| `stockPublications` | Immutable versioned publication snapshot headers | `{tenantId, version}` (unique) |
| `stockPublicationItems` | Immutable sanitized public medicine snapshot items | `{tenantId, publicationId, category}` |
| `subscriptionPlans`, `subscriptions`, `payments`, `invoices` | Configurable billing, grace periods, receipts | `{tenantId, createdAt}`, `invoiceNumber` (unique) |
| `notifications` | In-app, email, and optional WhatsApp notifications | `{tenantId, createdAt}`, `{userId, readAt}` |
| `auditLogs` | Immutable, redacted security & operational logs | `{tenantId, createdAt}`, `{severity, createdAt}` |
| `supportTickets` | Tenant-scoped support workflow | `{tenantId, createdAt}` |
| `complianceRequirements`, `complianceChecks` | Super-admin configurable UP rules | `key` (unique), `{tenantId, requirementKey}` |

## 3. Regulatory Questions Requiring Official Confirmation (Before Scaling)

Do **not** market IsoPharmacy as guaranteed regulatory compliance software until verified in writing with the **Agra Drug Inspector / UP Food Safety and Drug Administration (FSDA)**:

1. Which exact pharmacy, licence, and pharmacist fields must be displayed publicly on retail pharmacy websites?
2. Is a pharmacist photograph legally required on public websites, and under what consent/display rules?
3. What is the required format and refresh frequency for public stock publications (e.g., weekly vs. other)?
4. Do hospital pharmacies have additional price-disclosure obligations (e.g., purchase price vs. patient MRP vs. category)?
5. Are QR posters required to follow any specific size, text, or placement specification?

## 4. DPDP Act, 2023 Alignment

- **Data Minimization**: No patient medical records, prescriptions, or online medicine ordering collected.
- **Consent Management**: Pharmacist details are publicly displayed only when `publicDisplayConsent` is explicitly recorded (`consentRecordedAt`).
- **Auditability & Redaction**: All sensitive actions are logged in `auditLogs` with automatic redaction of passwords, tokens, and secrets.
- **No Fake Approval Badges**: Verification statuses clearly communicate that platform review is *not* government approval or certification.

## 5. Production Deployment Checklist

- Host Next.js on Vercel (or Node 20+ container) with `NODE_ENV=production`.
- Provision MongoDB Atlas (replica set M10+ for transactions and automated point-in-time backups).
- Generate strong 64-char hex values for `SESSION_SECRET` and `ENCRYPTION_KEY`.
- Configure Cloudflare DNS wildcard (`*.isomorphic.in`), Cloudflare R2 credentials (`STORAGE_PROVIDER=r2`), Resend (`EMAIL_PROVIDER=resend`), and optional Razorpay webhook keys.
- Run `npm run db:indexes` and `npm run db:seed` against staging first.
- Verify automated restore drill from Atlas snapshot before onboarding paying pharmacies.

## 6. Controlled Pilot Launch Checklist (3–5 Pharmacies)

- [ ] Onboard at least 1 retail medical shop and 1 hospital pharmacy.
- [ ] Time onboarding end-to-end (validate 15–30 minute target).
- [ ] Test template switching, branding customization, and live mobile display.
- [ ] Import sample Excel sheet, adjust internal stock, confirm public site does **not** change until published.
- [ ] Preview, publish snapshot v1, update internal stock, publish v2, test rollback to v3.
- [ ] Download and scan PNG, SVG, and printable A4 PDF QR posters.
- [ ] Verify staff user cannot publish stock, edit licence/branding, or view billing.
- [ ] Run `npm run test:isolation` and verify 100% pass rate.
- [ ] Complete independent security review & fix all critical/high findings.
