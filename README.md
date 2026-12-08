# STARKVEN Technologies

**Building Ideas. Engineering the Future.**

Digital Growth & Technology Agency platform built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Resend, and Supabase.

## Retained Documentation

- [PROJECT_STATUS.md](./PROJECT_STATUS.md) — Current implementation state, staged Migration `010` status, and verification summary
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, route domains, Supabase schema, and RLS design
- [FINAL_REPOSITORY_AUDIT.md](./FINAL_REPOSITORY_AUDIT.md) — Full repository inventory, dead-code cleanup, and architecture findings
- [FINAL_SECURITY_AUDIT.md](./FINAL_SECURITY_AUDIT.md) — Auth, RLS, webhook cryptography, CSP/security headers, and npm audit findings
- [FINAL_FUNCTIONALITY_MATRIX.md](./FINAL_FUNCTIONALITY_MATRIX.md) — Route-by-route public, customer portal, and admin console matrix
- [FINAL_I18N_COVERAGE.md](./FINAL_I18N_COVERAGE.md) — Exact 30-language dictionary coverage, RTL support, and URL prefix routing
- [FINAL_PERFORMANCE_SEO_REPORT.md](./FINAL_PERFORMANCE_SEO_REPORT.md) — Rendering strategy, bundle health, observed timings, and SEO/accessibility status
- [FINAL_TESTING_REPORT.md](./FINAL_TESTING_REPORT.md) — TypeScript, ESLint, 47-test suite, production build, and Playwright verification results
- [FINAL_DOCUMENTATION_CLEANUP.md](./FINAL_DOCUMENTATION_CLEANUP.md) — Inventory of audited Markdown files and rationale for consolidated removals
- [FINAL_PRODUCTION_READINESS.md](./FINAL_PRODUCTION_READINESS.md) — Go/No-Go production readiness summary and owner action items
- [ENVIRONMENT_CONFIGURATION_GUIDE.md](./ENVIRONMENT_CONFIGURATION_GUIDE.md) — Environment variables, Supabase SMTP, and optional gateway keys
- [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) — Step-by-step pre-launch checklist and Migration `010` SQL verification queries
- [KNOWN_ISSUES_AND_EXTERNAL_DEPENDENCIES.md](./KNOWN_ISSUES_AND_EXTERNAL_DEPENDENCIES.md) — Pending manual migrations, optional provider statuses, and external prerequisites
- [CHANGELOG.md](./CHANGELOG.md) — Chronological summary of master completion additions

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. Verification scripts:

- `npm run lint` — ESLint 9 (`eslint-config-next`)
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — Production Turbopack build
