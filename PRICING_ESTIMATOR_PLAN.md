# Pricing Estimator Implementation Plan (Phase 2C-C)

1. **Central Configuration (`src/config/packages.ts`):**
   - Preserve exact approved package prices (`Launch ₹4,999 + ₹14,999/mo`, `Growth ₹9,999 + ₹24,999/mo`, `Gold ₹19,999 + ₹39,999/mo`; 30 posts + 10 reels/mo).
   - Define `OPTIONAL_ESTIMATOR_EXTRAS` (`Domain registration`, `Hosting upgrade`, `Additional automation`, `Additional website work`, `AI-powered workflow upgrade`) with `"Requires quotation"` where no fixed agency price is approved—never inventing fictional prices.
   - Export pure `calculatePackageEstimate(input)` helper used by both client UI and server `/api/contact`.
2. **4-Step Bright Purple Estimator (`PackageEstimator.tsx`):**
   - **Step 1:** Choose Package (`Launch`, `Growth`, `Gold`).
   - **Step 2:** Choose Optional Requirements (toggles for `"Requires quotation"` items + optional known domain/hosting/API estimates).
   - **Step 3:** Customer-Paid Meta Advertising Budget (clear disclosure: not included in package, paid directly to Meta).
   - **Step 4:** Bright Purple Breakdown Panel showing One-Time Setup, Monthly Package Fee, Third-Party Costs, Advertising Budget, Estimated First-Month Total, Estimated Recurring Monthly Total, Unpriced `"Requires quotation"` items, `Reset` button, and **`Request a Project Quotation`** CTA linking cleanly to `/contact?...`.
