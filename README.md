# STARKVEN Technologies

**Building Ideas. Engineering the Future.**

Digital Growth & Technology Agency platform built with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Resend, and Supabase.

## Architecture Overview

- **Public Marketing & Legal Site** (`src/app/`): Homepage, Services, Packages, Work, Growth, Insights, Contact, FAQ, Privacy, Terms, Receipt Verification
- **Customer Portal** (`src/app/portal/`): Auth-protected project requests, quotations, invoices, payments, milestones, notifications, profile, settings
- **Admin Dashboard** (`src/app/admin/`): Role-protected operations console for clients, leads, quotations, invoices, payments, projects, email logs, translations, and the Website Health & Intelligence Centre (`/admin/health`)
- **API Layer** (`src/app/api/`): 36 route handlers covering admin, portal, public contact/receipt verification, Resend webhooks, and cron health checks
- **Database** (`supabase/migrations/`): 17 sequential PostgreSQL migrations (`001`–`017`) with Row Level Security (RLS)
- **Internationalization**: 4 active UI locales (`en`, `fr`, `ar`, `ur`) with RTL support for Arabic and Urdu

## Prerequisites

- Node.js 22+
- npm
- Supabase project (for live auth, database, and private storage)
- Resend account (optional, for transactional email delivery)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure required values (never commit `.env.local`).
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Scripts

- `npm run dev` — Start local development server
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint 9 (`eslint-config-next`)
- `npm run build` — Run production Next.js build
- `npm run start` — Start production server

## Supabase Migrations

Apply migrations in `supabase/migrations/` sequentially (`001` through `017`) in the Supabase SQL Editor or via Supabase CLI. Always review any migration containing `DROP TABLE` (e.g., `012_master_stabilization_grants_settings_audit.sql`) before executing against live data.

## Branch Strategy & CI/CD

- `main` — Stable, validated release branch
- `develop` — Integrated development branch
- `release/staging` — Pre-production verification branch
- `feature/*`, `qa/*`, `automation/ci-cd` — Active scoped branches merged via pull request

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, and an advisory `npm audit` on pull requests and pushes to `main`, `develop`, and `release/staging`.

## Technical Audit & Release Documentation

- [FINAL_PROJECT_STATUS.md](docs/technical-audit/FINAL_PROJECT_STATUS.md)
- [FINAL_REPAIR_REPORT.md](docs/technical-audit/FINAL_REPAIR_REPORT.md)
- [FINAL_DATABASE_VALIDATION.md](docs/technical-audit/FINAL_DATABASE_VALIDATION.md)
- [FINAL_SECURITY_REPORT.md](docs/technical-audit/FINAL_SECURITY_REPORT.md)
- [FINAL_RELEASE_REPORT.md](docs/technical-audit/FINAL_RELEASE_REPORT.md)
- [ENVIRONMENT_CONFIGURATION_GUIDE.md](ENVIRONMENT_CONFIGURATION_GUIDE.md)
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
- [CHANGELOG.md](CHANGELOG.md)
- [AGENTS.md](AGENTS.md)
