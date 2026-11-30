# Pricing Calculation & Validation Unit Tests (`tests/pricing-estimator.test.ts`)

Executed with Node.js `v26.5.0` (`node --test`): **7/7 tests passed (`0` failed, `0` skipped)**.

| Test Case | Verified Behaviour | Result |
| :--- | :--- | :--- |
| Approved package prices | `Launch` (`4999`/`14999`), `Growth` (`9999`/`24999`), `Gold` (`19999`/`39999`) | Passed |
| Launch + ₹0 ad budget | `firstMonthTotalInr = 19998`, `recurringMonthlyTotalInr = 14999` (setup excluded from recurring) | Passed |
| Growth + ad budget + one-time + recurring extras | `firstMonth = 39598`, `recurring = 28399` | Passed |
| Gold + unpriced extras | `firstMonth = 59998`, `recurring = 39999`, unknown extra ID ignored, unpriced labels preserved | Passed |
| Unknown package / negative / NaN rejection | `strictCalculatePackageEstimate` returns `null` | Passed |
| Query transfer & tampered total defence | `parseEstimatorQuery` rejects unknown/negative params, ignores tampered `firstMonthTotal=1`, preserves valid `note` & `extras` | Passed |
| Contact payload & server recalculation | `validateContactPayload` catches invalid email/phone/URL/message/privacy and recalculates server estimate (`37098`) | Passed |
