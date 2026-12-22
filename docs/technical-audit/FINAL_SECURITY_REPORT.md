# STARKVEN Technologies — Final Security Report

**Date:** 2026-12-19

---

## 1. Secret & Credential Scan

- **Automated repository scan** (`.ts`, `.tsx`, `.js`, `.mjs`, `.json`, `.yml`, `.yaml`, excluding `node_modules`, `.next`, `.git`, `package-lock.json`): **0 hardcoded secret patterns found**.
- **`.gitignore`:** Properly excludes `.env` and `.env*.local`.
- **`.env.local`:** Never modified and never printed.

---

## 2. Remediated Security Findings

| ID | Finding | Severity | Status | Fix |
|---|---|---|---|---|
| SEC-F01 | Missing CSRF (`verifySameOriginRequest`) on 4 mutating routes | Medium | **PASS** | Added to `admin/projects`, `admin/settings/domain-check`, `admin/bootstrap`, `portal/profile` |
| SEC-F02 | Client Component imported server-only `src/lib/health/engine.ts` | Medium | **PASS** | Extracted pure `src/lib/health/constants.ts`; 0 violations remain |
| SEC-F04 | Unthrottled `POST /api/verify-receipt` | Low | **PASS** | Added per-IP sliding-window rate limit (`20 req/min`, HTTP `429`) |
| SEC-F07 | Raw DB error messages exposed in `portal/profile/route.ts` | Low | **PASS** | Replaced with `sanitizeApiErrorMessage` |

---

## 3. Remaining / External Security Requirements

- **Live RLS & Storage Bucket Privacy (`payment-assets`):** **BLOCKED** — confirm in Supabase Dashboard.
- **HSTS Activation:** **BLOCKED** — requires `NEXT_PUBLIC_SITE_URL=https://...` in production hosting.
- **Secrets Rotation / Setup:** **BLOCKED** — configure `CRON_SECRET`, `RECEIPT_HMAC_SECRET`, `RESEND_WEBHOOK_SECRET` in hosting env.
- **Dependency Audit (`npm audit`):** **NOT TESTED** locally (network-restricted); configured as an advisory step in `.github/workflows/ci.yml`.
- **CSP `unsafe-inline` (`next.config.ts`):** **Low** — optional future hardening via nonces.
