# STARKVEN Technologies — Phase 2C Audit

**Subphase:** Phase 2C-A — Audit Only (No code modified)  
**Prerequisite Checkpoint:** `bf68b02` + Phase 2B public pages complete.

---

## 1. Existing Form & Pricing Inventory

| Component / File | Current State | Gaps Against Phase 2C Requirements |
| :--- | :--- | :--- |
| **`src/components/marketing/ContactSection.tsx`** | Minimal underline-input form with `Full Name`, `Phone`, `Email`, `Message`, and a `mailto:` button; no `Business Name`, `Estimated Budget`, `Website URL`, `Preferred Contact Method`, validation, loading/error/retry states, or estimator query-param transfer. | Requires full accessible fields, client + server validation, honeypot/rate limiting, privacy-policy acknowledgement, honest backend status (`503` unconfigured notice vs live DB), and estimator prefill support. |
| **`src/app/contact/page.tsx`** | Renders `PageHeader` + `ContactSection`. | Needs `Suspense` boundary if reading `useSearchParams` in `ContactSection`, or server-passed `searchParams` props. |
| **`src/app/api/*`** | Directory `src/app/api/` does not exist yet. | Need `src/app/api/contact/route.ts` (`POST /api/contact`) with TypeScript schema validation, server-side pricing recalculation, rate limiting, and honest backend-not-configured handling. |
| **`src/config/packages.ts`** | Centralizes `AGENCY_PACKAGES` (`Launch ₹4,999 + ₹14,999/mo`, `Growth ₹9,999 + ₹24,999/mo`, `Gold ₹19,999 + ₹39,999/mo`, all with 30 posts + 10 reels/mo). | Add central estimator calculation helper & typed optional requirement options (marking unpriced extras as `"Requires quotation"`). |
| **`src/components/marketing/PackageEstimator.tsx`** | Calculates basic agency + ad test + numeric domain/hosting/automation inputs; right summary panel still uses dark `#0A0A0C` styling; lacks unpriced `"Requires quotation"` toggles, `Reset` button, and full breakdown transfer. | Upgrade to 4-step Bright Purple estimator matching all calculation rules, `Reset`, and `"Request a Project Quotation"` transfer into `/contact`. |
| **Backend / Env / Validation Libs** | No `.env*` files, no `supabase/` directory, no `zod` package installed. | Keep dependency-free strict TypeScript validators shared cleanly between client & `POST /api/contact` server route (`src/lib/validation/contact.ts`) without adding unnecessary packages. |

---

## 2. Exact Files Planned for Modification in Phase 2C-B / 2C-C / 2C-D

- **Shared Config & Validation (Phase 2C-B / 2C-C):**
  - `src/config/packages.ts` (add typed optional requirements & central `calculatePackageEstimate` helper)
  - `src/lib/validation/contact.ts` *(new)* (shared TypeScript validation for contact fields, Indian/international phone validation, URL validation, budget, and estimator payload)
  - `src/app/api/contact/route.ts` *(new)* (`POST /api/contact` server validation, rate-limit, honeypot check, server-side estimate recalculation, honest `503` unconfigured-backend response when Supabase/email transport is absent)
- **UI Components & Pages:**
  - `src/components/marketing/ContactSection.tsx` (full Phase 2C-B form + estimator summary banner + validation/loading/retry/honest-backend states)
  - `src/app/contact/page.tsx` (pass `searchParams` cleanly to `ContactSection`)
  - `src/components/marketing/PackageEstimator.tsx` (Bright Purple summary panel, 4-step layout, unpriced `"Requires quotation"` items, `Reset`, `"Request a Project Quotation"` link)
- **Documentation (Phase 2C-D):**
  - `CONTACT_FORM_IMPLEMENTATION.md`, `PRICING_ESTIMATOR_IMPLEMENTATION.md`, `PHASE_2C_TEST_REPORT.md`, `PHASE_2C_COMPLETION_REPORT.md`.
