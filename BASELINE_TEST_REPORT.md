# STARKVEN Technologies — Baseline Test Report (`BASELINE_TEST_REPORT.md`)

**Phase:** 2 — Baseline Testing (Before Cleanup/Modification)  
**Date:** 2026-12-02  

---

## 1. Automated Checks

| Check | Command | Result | Details |
| :--- | :--- | :---: | :--- |
| TypeScript | `npx tsc --noEmit` | **PASS** | Exit code `0` |
| ESLint | `npm run lint` | **PASS** | Exit code `0` (`eslint`) |
| Unit Tests | `tests/*.test.ts` (4 suites) | **PASS** | `16/16` passed, `0` failed, `0` skipped |
| Vulnerability Audit | `npm audit --omit=dev` & `npm audit` | **PASS** | `found 0 vulnerabilities` |
| Production Build | `npm run build` | **FAIL (External Font Fetch)** | `next/font` failed to fetch `Manrope` and `Space Grotesk` from `https://fonts.googleapis.com` due to connection failure |

---

## 2. Route & Auth Redirect Probe (`npx next dev -p 3099`)

- **Public Routes (HTTP `200`)**: `/`, `/about`, `/services`, `/packages`, `/work`, `/growth`, `/insights`, `/contact`, `/faq`, `/privacy`, `/terms`
- **Auth Routes (HTTP `200`)**: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`
- **Unauthenticated Portal Redirects (HTTP `307`)**:
  - `/portal` → `/login?next=%2Fportal`
  - `/portal/profile` → `/login?next=%2Fportal%2Fprofile`
  - `/portal/request-project` → `/login?next=%2Fportal%2Frequest-project`
  - `/portal/requests` → `/login?next=%2Fportal%2Frequests`
  - `/portal/settings` → `/login?next=%2Fportal%2Fsettings`

---

## 3. Checks Not Run in Baseline (Scope & Access Limits)
- **Browser Console / Visual Layout / Authenticated Portal Interactions**: Chrome DevTools remote debugging (`DevToolsActivePort`) is not active on this machine, and no verified test user credentials or `SUPABASE_SERVICE_ROLE_KEY` are configured in `.env.local` to sign in autonomously.
- **Detail Slugs**: Specific dynamic slugs under `/services/[slug]`, `/work/[slug]`, and `/insights/[slug]` were not enumerated in the probe.
