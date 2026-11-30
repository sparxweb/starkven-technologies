# Pricing Estimator Implementation Report (Phase 2C)

## 1. Central Pricing Configuration & Engine ([src/config/packages.ts](file:///c:/Users/HP/OneDrive/Desktop/STARKVEN-TECHNOLOGIES/src/config/packages.ts))
- **Launch:** `₹4,999` setup + `₹14,999/mo` (30 posts + 10 reels/mo)
- **Growth *(Recommended)*:** `₹9,999` setup + `₹24,999/mo` (30 posts + 10 reels/mo, max 300 workflow runs/mo)
- **Gold:** `₹19,999` setup + `₹39,999/mo` (30 posts + 10 reels/mo, max 1,000 combined workflow runs/mo)
- **Calculation Functions:** `calculatePackageEstimate(input)` and strict `strictCalculatePackageEstimate(input)`:
  - `firstMonthTotalInr = setupFeeInr + monthlyFeeInr + oneTimeExtrasInr + recurringExtrasInr + adBudgetInr`
  - `recurringMonthlyTotalInr = monthlyFeeInr + recurringExtrasInr + adBudgetInr`
  - Setup fee is excluded from `recurringMonthlyTotalInr`; `"Requires quotation"` extras are listed under `unpricedExtrasLabels` without fictional prices.

## 2. Multi-Step Bright Purple Estimator ([src/components/marketing/PackageEstimator.tsx](file:///c:/Users/HP/OneDrive/Desktop/STARKVEN-TECHNOLOGIES/src/components/marketing/PackageEstimator.tsx))
- **4 Steps:** Package -> Additional Requirements (`Requires quotation` toggles + optional notes) -> Advertising & Third-Party Budget (₹0+ supported, Meta ad disclosure) -> Review Summary.
- **Controls:** Stepper navigation, `Back` / `Continue` preserving selections, `Reset` restoring defaults, and **`Request a Project Quotation`** transferring validated query params to `/contact`.
