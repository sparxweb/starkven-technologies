# Pricing Estimator Implementation Plan (Phase 2C-C)

**Strict Subphase Gates:**
- **Phase 2C-C-A (Current):** Audit & plan (`PHASE_2C_C_AUDIT.md`, `PRICING_ESTIMATOR_IMPLEMENTATION_PLAN.md`) — **Stop for approval.**
- **Phase 2C-C-B:** Build 4-step Bright Purple estimator UI in `PackageEstimator.tsx` (package selection cards, optional requirements with `"Requires quotation"` + notes, Meta ad budget step, Bright Purple summary breakdown) — **Stop for approval.**
- **Phase 2C-C-C:** Wire central `calculatePackageEstimate` logic in `src/config/packages.ts`, input validation (preventing negative numbers), and `Reset` button restoring defaults — **Stop for approval.**
- **Phase 2C-C-D:** Connect `"Request a Project Quotation"` to `/contact` (`parseEstimatorQuery` + `ContactSection` + `/api/contact` server recalculation), run deterministic unit tests + `tsc` + `lint` + `build` + Playwright multi-viewport QA & 11 screenshots, and deliver `PRICING_ESTIMATOR_IMPLEMENTATION.md`, `PRICING_CALCULATION_TESTS.md`, `PHASE_2C_C_TEST_REPORT.md`, `PHASE_2C_C_COMPLETION_REPORT.md` — **Stop for approval.**

---

## Calculation & Transfer Specification

1. **Central Formula (`calculatePackageEstimate`):**
   - `firstMonthTotalInr = setupFeeInr + monthlyFeeInr + oneTimeExtrasInr + recurringExtrasInr + firstMonthAdBudgetInr`
   - `recurringMonthlyTotalInr = monthlyFeeInr + recurringExtrasInr + recurringAdBudgetInr`
   - Setup fee is **never** included in `recurringMonthlyTotalInr`.
   - Unpriced `"Requires quotation"` items (`domain-registration`, `hosting-upgrade`, `additional-website-work`, `additional-automation`, `additional-services`) are **never** assigned fictional rupee amounts; they are listed separately under `unpricedRequirements`.
2. **Estimator-to-Contact Transfer (`/contact`):**
   - `"Request a Project Quotation"` builds validated query params (`package`, `adBudget`, `domain`, `hosting`, `automation`, `extras`, `note`).
   - `parseEstimatorQuery` rejects invalid `packageId`s, ignores unknown extra IDs, clamps negative numbers to `0`, and **recalculates** all totals from `AGENCY_PACKAGES`.
   - `POST /api/contact` recalculates the estimate independently on the server and never trusts client-submitted totals.
