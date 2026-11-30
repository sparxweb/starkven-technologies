# STARKVEN Technologies — Phase 2C-C Audit

**Subphase:** Phase 2C-C-A — Audit Only (No source code modified)  
**Prerequisite:** Phase 2C-B complete & verified (`c93adce` + Phase 2C-B contact form & `/api/contact`).

---

## 1. Existing Implementation Audit

| File | Current State | Phase 2C-C Gaps & Findings |
| :--- | :--- | :--- |
| **`src/config/packages.ts`** | Centralizes `AGENCY_PACKAGES` (`Launch ₹4,999 + ₹14,999/mo`, `Growth ₹9,999 + ₹24,999/mo`, `Gold ₹19,999 + ₹39,999/mo`, all with 30 posts + 10 reels/mo), `OPTIONAL_ESTIMATOR_EXTRAS` (`Requires quotation`), and `calculatePackageEstimate`. | Update `calculatePackageEstimate` to also accept optional `additionalNotes`, validate unknown `packageId` strictly (return explicit error/fallback indicator or typed validation), and add `adBudgetInr` cleanly to both `firstMonthTotalInr` and `recurringMonthlyTotalInr` when recurring ad budget applies. |
| **`src/components/marketing/PackageEstimator.tsx`** | Uses local `useState` math instead of `calculatePackageEstimate`; right breakdown card still uses `#0A0A0C` dark styling; missing `"Requires quotation"` requirement toggles, additional notes field, `Reset` button, step-by-step flow (`Step 1` -> `Step 2` -> `Step 3` -> `Step 4`), and `note` query transfer. | Rebuild UI in the approved Bright Purple light system (`#FFFFFF` / `#F4F0FF` / `#6D28D9`), wire `calculatePackageEstimate`, add 4-step controls + `"Requires quotation"` toggles + `Reset` + `"Request a Project Quotation"`. |
| **`src/app/packages/page.tsx` & `PackagesSection.tsx`** | Renders `PackagesSection` (`showEstimator = true`) cleanly in Bright Purple. | Preserve layout & pricing; ensure estimator matches package comparison table 1:1. |
| **`src/lib/validation/contact.ts`, `ContactSection.tsx`, `src/app/contact/page.tsx`, `src/app/api/contact/route.ts`** | Phase 2C-B validation, `parseEstimatorQuery`, `ContactSection` banner, and `POST /api/contact` server-side recalculation are implemented and working. | Extend `parseEstimatorQuery` & `ContactSection` cleanly to also carry optional `additionalNotes` (`note` query param, sanitized/length-capped) without breaking Phase 2C-B behaviour. |
| **Unit Testing** | No automated unit test runner (`vitest`/`jest`) is installed; Node.js built-in `node:test` (`node --test`) or TypeScript `tsc` check can execute deterministic tests without adding unnecessary npm dependencies. | Write deterministic unit tests covering all 17 calculation, validation, tampering, and edge cases using Node's built-in test runner (`tests/pricing-estimator.test.mjs` or `.ts` compiled cleanly). |

---

## 2. Exact Files Planned for Modification

1. `src/config/packages.ts` — Refine `calculatePackageEstimate` types & deterministic calculation rules.
2. `src/components/marketing/PackageEstimator.tsx` — Multi-step Bright Purple estimator UI, `"Requires quotation"` extras, ad budget disclosure, breakdown summary, `Reset`, `"Request a Project Quotation"`.
3. `src/lib/validation/contact.ts` — Support sanitized `note` / `additionalNotes` transfer & strict unknown-package / negative-amount rejection in `parseEstimatorQuery`.
4. `src/components/marketing/ContactSection.tsx` — Display transferred `additionalNotes` inside the attached quotation summary & pre-filled description.
5. `tests/pricing-estimator.test.mjs` *(new)* — Deterministic unit tests for all packages, ad budgets, extras, unpriced items, invalid inputs, and tampered totals.
