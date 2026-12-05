import assert from "node:assert/strict";
import test from "node:test";
import { calculateProjectEstimate } from "../src/config/configurator";
import { validatePortalProjectRequest } from "../src/lib/validation/portal-request";
import { sanitizeNextPath } from "../src/lib/supabase/config";

test("calculateProjectEstimate computes Launch, Growth, Gold accurately without ad budget inflation", () => {
  const launch = calculateProjectEstimate({ packageId: "launch", adBudgetInr: 20000 });
  assert.equal(launch.setupFeeInr, 2999);
  assert.equal(launch.monthlyFeeInr, 6999);
  assert.equal(launch.firstMonthAgencyTotalInr, 9998);
  assert.equal(launch.firstPaymentTotalInr, 29998);
  assert.equal(launch.recurringMonthlyTotalInr, 26999);
  assert.equal(launch.adBudgetInr, 20000);
  assert.equal(launch.requiresCustomQuotation, false);

  const growthCustom = calculateProjectEstimate({
    packageId: "growth",
    requirementKeys: ["addon-instagram-reel", "addon-website-page"],
    adBudgetInr: 10000,
    domainFeeInr: 1200,
    hostingMonthlyInr: 500,
  });
  assert.equal(growthCustom.setupFeeInr, 4999);
  assert.equal(growthCustom.monthlyFeeInr, 9999);
  assert.equal(growthCustom.firstPaymentTotalInr, 26698);
  assert.equal(growthCustom.recurringMonthlyTotalInr, 20499);
  assert.equal(growthCustom.selectedItems.length, 2);
  assert.equal(growthCustom.requiresCustomQuotation, true);

  const customOnly = calculateProjectEstimate({
    packageId: null,
    requirementItems: [
      { key: "addon-website-page", quantity: 1 },
      { key: "addon-instagram-reel", quantity: 1 },
      { key: "addon-instagram-ad-campaign", quantity: 1 },
    ],
    adBudgetInr: 15000,
  });
  assert.equal(customOnly.setupFeeInr, 0);
  assert.equal(customOnly.monthlyFeeInr, 0);
  assert.equal(customOnly.firstMonthAgencyTotalInr, 0);
  assert.equal(customOnly.ongoingMonthlyTotalInr, 0);
  assert.equal(customOnly.firstPaymentTotalInr, 15000);
  assert.equal(customOnly.recurringMonthlyTotalInr, 15000);
  assert.equal(customOnly.adBudgetInr, 15000);
  assert.equal(customOnly.requiresCustomQuotation, true);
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
    requirementKeys: ["addon-custom-web-functionality"],
    adBudgetInr: 20000,
    domainFeeInr: 999,
    hostingMonthlyInr: 499,
    businessName: "Starkven Client Pvt Ltd",
    phone: "+91 9876543210",
    websiteUrl: "https://example.com",
    status: "submitted",
    // Simulate client price-tampering fields
    ...({ setupFeeInr: 1, monthlyFeeInr: 0 } as Record<string, unknown>),
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.estimate.setupFeeInr, 7999);
  assert.equal(valid.sanitized?.estimate.monthlyFeeInr, 14999);
  assert.equal(valid.sanitized?.estimate.firstPaymentTotalInr, 44496);
  assert.equal(valid.sanitized?.estimate.recurringMonthlyTotalInr, 35498);
  assert.equal(valid.sanitized?.estimate.requiresCustomQuotation, true);
});

test("sanitizeNextPath blocks open redirects", () => {
  assert.equal(sanitizeNextPath("https://evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("//evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("/portal/request-project?package=gold", "/portal"), "/portal/request-project?package=gold");
});
