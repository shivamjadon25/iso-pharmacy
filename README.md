# IsoPharmacy — Multi-Tenant Pharmacy Website & SaaS Platform

Production-ready multi-tenant SaaS application built with **Next.js (App Router)**, **Strict TypeScript**, **Tailwind CSS**, **Zod**, and **MongoDB / Mongoose**.

Each pharmacy gets its own branded public website (subdomain or verified custom domain), private owner/staff dashboard, medicine catalogue, strictly separated internal vs. published stock snapshots, compliance/verification tracking, QR code generator (PNG, SVG, A4 PDF poster), and immutable audit logs.

## Quick Start (Local Development)

1. Copy environment config:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `MONGODB_URI`, `SESSION_SECRET`, and `ENCRYPTION_KEY`.

2. Install dependencies:
   ```bash
   npm install
   ```

3. Sync MongoDB indexes & seed demo data:
   ```bash
   npm run db:indexes
   npm run db:seed
   ```

4. Start dev server:
   ```bash
   npm run dev
   ```

### Seeded Demo Accounts (Local Dev Only)
- **Super Admin**: `admin@isopharmacy.in` / `Admin!ChangeMe123` → `/admin`
- **Retail Pharmacy Owner**: `owner@sharmamedical.demo` / `DemoOwner!1234` → `/dashboard` (public site: `/sites/sharma-medical-agra`)
- **Hospital Pharmacy Owner**: `owner@cityhospital.demo` / `DemoHosp!1234` → `/dashboard` (public site: `/sites/city-hospital-pharmacy`)

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Run unit + tenant isolation tests |
| `npm run test:isolation` | Run release-blocking cross-tenant isolation tests |
| `npm run db:indexes` | Synchronize all MongoDB compound & unique indexes |
| `npm run db:seed` | Seed roles, templates, plans, UP compliance rules, and pilot demos |

## Documentation
See [docs/ARCHITECTURE_AND_PILOT.md](docs/ARCHITECTURE_AND_PILOT.md) for:
- Multi-tenant isolation strategy
- MongoDB collection design & index map
- Regulatory verification questions (Agra Drug Inspector / UP FSDA)
- DPDP Act 2023 controls
- Production deployment, Cloudflare R2 / custom domains, and backup/restore notes
- Controlled 3–5 pharmacy pilot launch checklist
# iso-pharmacy
