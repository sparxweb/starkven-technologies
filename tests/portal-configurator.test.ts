import assert from "node:assert/strict";
import test from "node:test";
import { calculateProjectEstimate } from "../src/config/configurator";
import { validatePortalProjectRequest } from "../src/lib/validation/portal-request";
import { sanitizeNextPath } from "../src/lib/supabase/config";

test("calculateProjectEstimate computes Launch, Growth, Gold accurately without ad budget inflation", () => {
  const launch = calculateProjectEstimate({ packageId: "launch", adBudgetInr: 20000 });
  assert.equal(launch.setupFeeInr, 4999);
  assert.equal(launch.monthlyFeeInr, 14999);
  assert.equal(launch.firstMonthAgencyTotalInr, 19998);
  assert.equal(launch.adBudgetInr, 20000);
  assert.equal(launch.requiresCustomQuotation, false);

  const growthCustom = calculateProjectEstimate({
    packageId: "growth",
    requirementKeys: ["ai-lead-qualification", "bi-executive-dashboard"],
    adBudgetInr: 35000,
  });
  assert.equal(growthCustom.setupFeeInr, 9999);
  assert.equal(growthCustom.monthlyFeeInr, 24999);
  assert.equal(growthCustom.selectedItems.length, 2);
  assert.equal(growthCustom.requiresCustomQuotation, true);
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
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.estimate.setupFeeInr, 19999);
  assert.equal(valid.sanitized?.estimate.monthlyFeeInr, 39999);
  assert.equal(valid.sanitized?.estimate.requiresCustomQuotation, true);
});

test("sanitizeNextPath blocks open redirects", () => {
  assert.equal(sanitizeNextPath("https://evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("//evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("/portal/request-project?package=gold", "/portal"), "/portal/request-project?package=gold");
});
