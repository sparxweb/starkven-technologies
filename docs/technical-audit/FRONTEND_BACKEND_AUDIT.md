# STARKVEN Technologies — Frontend, Backend & Supabase Audit

**Audit Date:** 2026-12-18

---

## 1. Architecture Overview

- **Routing:** Next.js 16 App Router with `src/proxy.ts` handling i18n prefix rewriting (`/fr`, `/ar`, `/ur`, etc.) and Supabase session refresh/redirects.
- **Protected Route Enforcement:** Two layers:
  1. `src/proxy.ts` → `updateSession()` checks Supabase auth + email verification for `/portal/*` and `/admin/*`.
  2. `src/app/portal/layout.tsx` and `src/app/admin/layout.tsx` re-verify auth/role server-side (`dynamic = "force-dynamic"`).
- **Supabase Clients:**
  - `src/lib/supabase/client.ts` — Browser client (public key)
  - `src/lib/supabase/server.ts` — SSR/API client (cookie-based)
  - `src/lib/supabase/admin.ts` — Service-role client (server-only)
  - `src/lib/supabase/middleware.ts` — Edge/proxy session refresher
- **Data Model:** 17 forward SQL migrations (`001`–`017`) covering profiles, regional preferences, service marketplace, quotations, invoices, payment instructions, Google Form payment workflow, verified receipts with hashed tokens, operations/i18n, and health intelligence centre.

---

## 2. Frontend Routes Summary (52 `page.tsx` Files)

| Area | Count | Routes | Audit Status |
|---|---|---|---|
| Public Marketing & Legal | 19 | `/`, `/about`, `/services`, `/services/[slug]`, `/packages`, `/work`, `/work/[slug]`, `/growth`, `/insights`, `/insights/[slug]`, `/contact`, `/faq`, `/privacy`, `/terms`, `/verify-receipt`, `/verify-payment/[verificationId]`, etc. | Source inspected; runtime rendering **Not Tested** (blocked by build error). |
| Authentication | 5 | `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email` | Source & proxy guards inspected. |
| Customer Portal | 15 | `/portal`, `/portal/admin-bootstrap`, `/portal/invoices`, `/portal/invoices/[id]`, `/portal/milestones`, `/portal/notifications`, `/portal/payments`, `/portal/profile`, `/portal/projects`, `/portal/projects/[id]`, `/portal/request-project`, `/portal/requests`, `/portal/requests/[id]`, `/portal/requests/[id]/quotation`, `/portal/settings`, `/portal/support` | Protected by `proxy.ts` and `portal/layout.tsx`. |
| Admin Dashboard | 13 | `/admin`, `/admin/clients`, `/admin/clients/[id]`, `/admin/email-logs`, `/admin/health`, `/admin/health/reports`, `/admin/invoices`, `/admin/leads`, `/admin/notifications`, `/admin/payments`, `/admin/projects`, `/admin/projects/[id]`, `/admin/quotations`, `/admin/quotations/[id]`, `/admin/settings` | Protected by `proxy.ts` + `requireAdminContext()`. `/admin/health` currently **FAILING BUILD**. |

Note: `error.tsx`, `global-error.tsx`, `loading.tsx`, and `not-found.tsx` are present at root, plus `error.tsx` and `loading.tsx` inside both `/admin` and `/portal`.

---

## 3. API Routes Summary (36 `route.ts` Files)

- **Admin APIs (24):** 23 enforce `requireAdminContext()`. `/api/admin/bootstrap` enforces `ADMIN_BOOTSTRAP_SECRET` + single-admin lock.
- **Portal APIs (7):** All check authenticated user via `createSupabaseServerClient()`.
- **Public/System APIs (5):**
  - `/api/contact` (`POST`) — Rate limited + honeypot + dedupe + validation.
  - `/api/cron/health` (`GET`) — Bearer `CRON_SECRET` (`timingSafeEqual`).
  - `/api/currency/rates` (`GET`) — Public exchange rates.
  - `/api/verify-receipt` (`POST`) — Format check + SHA-256 token hash RPC.
  - `/api/webhooks/resend` (`POST`) — Svix signature verification + replay dedupe.

---

## 4. Performance & SEO Findings

1. **Dynamic Root Layout (`src/app/layout.tsx:86-88`):** Calling `headers()` and `cookies()` inside `RootLayout` forces dynamic server rendering (SSR) for every page in the app, preventing static generation (SSG) of marketing pages like `/about`, `/faq`, `/privacy`, `/terms`.
2. **`INDEXABLE_LOCALES` Mismatch (`src/lib/seo.ts:6-14`):** Lists `["en", "fr", "ar", "es", "de", "hi", "ja"]`, which **includes partial translations** (`es`, `de`, `hi`, `ja`) and **omits `ur` (Urdu)**, even though `ACTIVE_UI_LANGUAGE_CODES` in `src/config/locale.ts:108` is `["en", "fr", "ar", "ur"]`.
3. **`robots.ts` Coverage (`src/app/robots.ts:11`):** Disallows `["/portal", "/admin", "/api", "/login", "/signup"]`; consider also disallowing `/forgot-password`, `/reset-password`, `/verify-email`, `/verify-payment`, `/verify-receipt`.
4. **Metadata & Structured Data:** Root layout includes `metadataBase`, `title.template`, `openGraph`, Organization JSON-LD, and WebSite JSON-LD.
5. **Images:** `next.config.ts` enables `image/avif` and `image/webp`.

---

## 5. Testing Coverage Summary

- **17 test files** exist in `tests/` (covering admin access, bootstrap, auth validation, contact validation, email quotations, Google Forms payment, health centre, i18n, master features, password recovery, payment remediation, PDF documents, portal configurator, preferences/currency, stabilization, and verified payment receipt).
- **Gap:** `package.json` defines no `"test"` script.
