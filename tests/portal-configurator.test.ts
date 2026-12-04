import assert from "node:assert/strict";
import test from "node:test";
import { calculateProjectEstimate } from "../src/config/configurator";
import { validatePortalProjectRequest } from "../src/lib/validation/portal-request";
import { sanitizeNextPath } from "../src/lib/supabase/config";

test("calculateProjectEstimate computes Launch, Growth, Gold accurately without ad budget inflation", () => {
  const launch = calculateProjectEstimate({ packageId: "launch", adBudgetInr: 20000 });
  assert.equal(launch.setupFeeInr, 4999);
  assert.equal(launch.monthlyFeeInr, 17999);
  assert.equal(launch.firstMonthAgencyTotalInr, 22998);
  assert.equal(launch.adBudgetInr, 20000);
  assert.equal(launch.requiresCustomQuotation, false);

  const growthCustom = calculateProjectEstimate({
    packageId: "growth",
    requirementKeys: ["ai-lead-qualification", "bi-executive-dashboard"],
    adBudgetInr: 35000,
  });
  assert.equal(growthCustom.setupFeeInr, 19999);
  assert.equal(growthCustom.monthlyFeeInr, 29999);
  assert.equal(growthCustom.selectedItems.length, 2);
  assert.equal(growthCustom.requiresCustomQuotation, false);

  const customOnly = calculateProjectEstimate({
    packageId: null,
    requirementItems: [
      { key: "web-additional-pages", quantity: 2 },
      { key: "mkt-extra-reels", quantity: 2 },
      { key: "mkt-paid-ads", quantity: 1 },
    ],
    adBudgetInr: 15000,
  });
  assert.equal(customOnly.setupFeeInr, 2000);
  assert.equal(customOnly.monthlyFeeInr, 4500);
  assert.equal(customOnly.firstMonthAgencyTotalInr, 6500);
  assert.equal(customOnly.ongoingMonthlyTotalInr, 4500);
  assert.equal(customOnly.adBudgetInr, 15000);
  assert.ok(customOnly.selectedItems.every((i) => i.lineOneTimeInr > 0 || i.lineMonthlyInr > 0));
});

test("validatePortalProjectRequest rejects invalid packages and empty custom scopes", () => {
  const empty = validatePortalProjectRequest({ packageId: "custom-only", requirementKeys: [] });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.scope);

  const invalidPkg = validatePortalProjectRequest({ packageId: "enterprise-fake" });
  assert.equal(invalidPkg.valid, false);
  assert.ok(invalidPkg.errors.packageId);

  const missingBusiness = validatePortalProjectRequest({
    packageId: "gold",
    status: "submitted",
    businessName: "",
  });
  assert.equal(missingBusiness.valid, false);
  assert.ok(missingBusiness.errors.businessName);

  const valid = validatePortalProjectRequest({
    packageId: "gold",
    requirementKeys: ["web-ecommerce-storefront"],
    adBudgetInr: 50000,
    businessName: "Starkven Client Pvt Ltd",
    phone: "+91 9876543210",
    websiteUrl: "https://example.com",
    status: "submitted",
    // Simulate client price-tampering fields
    ...({ setupFeeInr: 1, monthlyFeeInr: 0 } as Record<string, unknown>),
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.estimate.setupFeeInr, 31999);
  assert.equal(valid.sanitized?.estimate.monthlyFeeInr, 44999);
  assert.equal(valid.sanitized?.estimate.requiresCustomQuotation, false);
});

test("sanitizeNextPath blocks open redirects", () => {
  assert.equal(sanitizeNextPath("https://evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("//evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("/portal/request-project?package=gold", "/portal"), "/portal/request-project?package=gold");
});
