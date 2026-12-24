# STARKVEN Technologies

[![CI Validation](https://github.com/sparxweb/starkven-technologies/actions/workflows/ci.yml/badge.svg)](https://github.com/sparxweb/starkven-technologies/actions/workflows/ci.yml)

**Building Ideas. Engineering the Future.**

Multinational digital business-growth agency platform built with **Next.js 16 (App Router, Turbopack)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase**, and **Resend**.

---

## Implemented Features

- **Public Website:** Homepage, About, Services, Packages (with live multi-currency comparison & calculator), Work, Growth, Insights, Contact, FAQ, Privacy, Terms, Public Receipt Verification
- **Multi-Step Project Brief (`/brief`):** 4-step wizard with server-authoritative pricing recalculation, honeypot/rate-limiting, and private **PDF/DOCX** uploads (magic-byte validated)
- **Internationalization:** 4 active UI locales (`en`, `fr`, `ar`, `ur`) with RTL layout direction for Arabic & Urdu, plus separate country and currency selection (23 currencies, 249 countries)
- **Customer Portal (`/portal`):** Auth-protected workspace for project requests, quotations, invoices, payments, milestones, notifications, regional preferences, and **DPDP Act / GDPR self-service data export & deletion requests**
- **Admin Dashboard (`/admin`):** Role-protected operations console for clients, leads, quotations, invoices, manual payment verification, projects, email logs, translations, **Catalogue & Briefs Manager (`/admin/catalog`)**, and **Website Health & Intelligence Centre (`/admin/health`)**
- **Authentication & RBAC:** Supabase SSR email/password + 8-digit OTP verification/recovery, hierarchical RBAC (`owner > manager > staff > customer`, mapping legacy `admin` → `owner`), and opt-in admin TOTP MFA helper (`ENFORCE_ADMIN_MFA=true`)

## Prerequisites (Windows)

- **Node.js 24** (`.nvmrc` pinned to `24`; `engines.node >= 22.18.0`)
- **npm**
- **Git for Windows**
- Existing active **Supabase** project & optional **Resend** account

## Local Setup (PowerShell)

```powershell
git clone https://github.com/sparxweb/starkven-technologies.git
cd starkven-technologies
npm ci
Copy-Item .env.example .env.local
# Populate .env.local with your keys (never commit .env.local)
npm run dev
```

Open `http://localhost:3000`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local Next.js dev server |
| `npm run typecheck` | TypeScript validation (`tsc --noEmit`) |
| `npm run lint` | ESLint 9 (`eslint-config-next`) |
| `npm test` | Native `node:test` unit suite (`79` tests, `19` files) |
| `npm run test:e2e` | Playwright Chromium E2E tests (desktop + mobile) |
| `npm run build` | Production Turbopack build (`60` routes/pages) |

## Supabase & Migrations

Migrations live in `supabase/migrations/` (`001`–`018`). See [supabase/README.md](supabase/README.md) for ordering and RLS verification queries.

## Manual Netlify Deployment

GitHub-to-Netlify integration is **optional**. To deploy manually with full Next.js 16 SSR & all API routes (no static export):

```powershell
npx netlify-cli login
npx netlify-cli link
npx netlify-cli deploy --build
```

Configuration is managed in [netlify.toml](netlify.toml) (`NODE_VERSION = "24"`, OpenNext auto-detection).

## Branch Strategy & CI/CD

- **`main`** — Approved production-ready code
- **`develop`** — Integration branch for reviewed PRs
- Short-lived branches: `feature/*`, `fix/*`, `hotfix/*`, `release/*`, `chore/*`, `qa/*`, `automation/*`
- Workflows under `.github/workflows/`: `ci.yml`, `pull-request-checks.yml`, `security.yml`, `release.yml`, plus `.github/dependabot.yml`

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Documentation

- [docs/BACKUP_RESTORE_AND_PQC_GUIDE.md](docs/BACKUP_RESTORE_AND_PQC_GUIDE.md)
- [docs/technical-audit/FINAL_RELEASE_READINESS_REPORT.md](docs/technical-audit/FINAL_RELEASE_READINESS_REPORT.md)
- [docs/technical-audit/NETLIFY_DEPLOYMENT_AND_VALIDATION_REPORT.md](docs/technical-audit/NETLIFY_DEPLOYMENT_AND_VALIDATION_REPORT.md)
- [ENVIRONMENT_CONFIGURATION_GUIDE.md](ENVIRONMENT_CONFIGURATION_GUIDE.md)
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
- [CHANGELOG.md](CHANGELOG.md)

## License

All rights reserved — © STARKVEN Technologies. No open-source license is granted unless explicitly added by the repository owner.
