import assert from "node:assert/strict";
import test from "node:test";
import { calculateProjectEstimate } from "../src/config/configurator";
import { validatePortalProjectRequest } from "../src/lib/validation/portal-request";
import { sanitizeNextPath } from "../src/lib/supabase/config";

test("calculateProjectEstimate computes Launch, Growth, Gold, priced add-ons, and excludes ad spend", () => {
  // Test Case 1: Launch with no add-ons (adBudgetInr kept separate)
  const launch = calculateProjectEstimate({ packageId: "launch", adBudgetInr: 20000 });
  assert.equal(launch.packageSetupFeeInr, 2999);
  assert.equal(launch.packageMonthlyFeeInr, 6999);
  assert.equal(launch.setupFeeInr, 2999);
  assert.equal(launch.monthlyFeeInr, 6999);
  assert.equal(launch.firstPaymentTotalInr, 9998);
  assert.equal(launch.recurringMonthlyTotalInr, 6999);
  assert.equal(launch.adBudgetInr, 20000);
  assert.equal(launch.requiresCustomQuotation, false);

  // Test Cases 2, 3, 4, 5, 14: Growth + 2 IG posts (500) + 2 reels (1600) + 1 page (1000 one-time) + 1 ad campaign (1500/mo)
  const growthAddons = calculateProjectEstimate({
    packageId: "growth",
    requirementItems: [
      { key: "addon-instagram-post", quantity: 2 },
      { key: "addon-instagram-reel", quantity: 2 },
      { key: "addon-website-page", quantity: 1 },
      { key: "addon-instagram-ad-campaign", quantity: 1 },
    ],
    adBudgetInr: 10000,
    domainFeeInr: 1200,
    hostingMonthlyInr: 500,
  });
  assert.equal(growthAddons.addonsOneTimeInr, 3100);
  assert.equal(growthAddons.addonsMonthlyInr, 1500);
  assert.equal(growthAddons.setupFeeInr, 8099);
  assert.equal(growthAddons.monthlyFeeInr, 11499);
  assert.equal(growthAddons.firstPaymentTotalInr, 19598);
  assert.equal(growthAddons.recurringMonthlyTotalInr, 11499);
  assert.equal(growthAddons.selectedItems.length, 4);
  assert.equal(growthAddons.requiresCustomQuotation, false);

  // Test Case 6: Duplicate cart keys merge quantity cleanly
  const customOnly = calculateProjectEstimate({
    packageId: null,
    requirementItems: [
      { key: "addon-website-page", quantity: 1 },
      { key: "addon-website-page", quantity: 1 },
      { key: "addon-youtube-shorts", quantity: 2 },
      { key: "addon-x-post", quantity: 2 },
    ],
    adBudgetInr: 15000,
  });
  assert.equal(customOnly.selectedItems.length, 3);
  assert.equal(customOnly.addonsOneTimeInr, 3300);
  assert.equal(customOnly.addonsMonthlyInr, 0);
  assert.equal(customOnly.firstPaymentTotalInr, 3300);
  assert.equal(customOnly.recurringMonthlyTotalInr, 0);
  assert.equal(customOnly.adBudgetInr, 15000);
  assert.equal(customOnly.requiresCustomQuotation, false);
});

test("validatePortalProjectRequest rejects invalid packages and empty custom scopes", () => {
  const empty = validatePortalProjectRequest({ packageId: "custom-only", requirementKeys: [] });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.scope);

  const invalidPkg = validatePortalProjectRequest({ packageId: "enterprise-fake" });
  assert.equal(invalidPkg.valid, false);
  assert.ok(invalidPkg.errors.packageId);

  const missingEmail = validatePortalProjectRequest({
    packageId: "launch",
    fullName: "Ananya Rao",
    email: "",
    confirmationAccepted: true,
    status: "submitted",
  });
  assert.equal(missingEmail.valid, false);
  assert.ok(missingEmail.errors.email);

  const invalidEmail = validatePortalProjectRequest({
    packageId: "launch",
    fullName: "Ananya Rao",
    email: "not-an-email",
    confirmationAccepted: true,
    status: "submitted",
  });
  assert.equal(invalidEmail.valid, false);
  assert.ok(invalidEmail.errors.email);

  const missingConfirmation = validatePortalProjectRequest({
    packageId: "launch",
    fullName: "Ananya Rao",
    email: "Ananya.Rao@gmail.com",
    confirmationAccepted: false,
    status: "submitted",
  });
  assert.equal(missingConfirmation.valid, false);
  assert.ok(missingConfirmation.errors.confirmationAccepted);

  // Package-only with optional businessName & optional WhatsApp omitted
  const packageOnly = validatePortalProjectRequest({
    packageId: "launch",
    fullName: "Ananya Rao",
    email: "  Ananya.Rao@GMAIL.com ",
    businessName: "",
    phone: "",
    confirmationAccepted: true,
    idempotencyKey: "idem-launch-001",
    status: "submitted",
  });
  assert.equal(packageOnly.valid, true);
  assert.equal(packageOnly.sanitized?.email, "ananya.rao@gmail.com");
  assert.equal(packageOnly.sanitized?.idempotencyKey, "idem-launch-001");
  assert.equal(packageOnly.sanitized?.estimate.firstPaymentTotalInr, 9998);
  assert.equal(packageOnly.sanitized?.estimate.recurringMonthlyTotalInr, 6999);

  // One add-on
  const oneAddon = validatePortalProjectRequest({
    packageId: "growth",
    requirementItems: [{ key: "addon-instagram-post", quantity: 2 }],
    fullName: "Rohan Sharma",
    email: "rohan@gmail.com",
    confirmationAccepted: true,
    status: "submitted",
  });
  assert.equal(oneAddon.valid, true);
  assert.equal(oneAddon.sanitized?.estimate.addonsOneTimeInr, 500);
  assert.equal(oneAddon.sanitized?.estimate.firstPaymentTotalInr, 15498);
  assert.equal(oneAddon.sanitized?.estimate.recurringMonthlyTotalInr, 9999);

  // Multiple add-ons + optional WhatsApp + price-tampering protection
  const valid = validatePortalProjectRequest({
    packageId: "gold",
    requirementItems: [
      { key: "addon-website-page", quantity: 2 },
      { key: "addon-custom-web-functionality", quantity: 1 },
    ],
    adBudgetInr: 20000,
    domainFeeInr: 999,
    hostingMonthlyInr: 499,
    fullName: "Starkven Client",
    email: "client@gmail.com",
    businessName: "Starkven Client Pvt Ltd",
    phone: "+91 9876543210",
    websiteUrl: "https://example.com",
    confirmationAccepted: true,
    status: "submitted",
    // Simulate client price-tampering fields
    ...({ setupFeeInr: 1, monthlyFeeInr: 0 } as Record<string, unknown>),
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.sanitized?.estimate.setupFeeInr, 9999);
  assert.equal(valid.sanitized?.estimate.monthlyFeeInr, 14999);
  assert.equal(valid.sanitized?.estimate.firstPaymentTotalInr, 24998);
  assert.equal(valid.sanitized?.estimate.recurringMonthlyTotalInr, 14999);
  assert.equal(valid.sanitized?.estimate.requiresCustomQuotation, true);
});

test("sanitizeNextPath blocks open redirects", () => {
  assert.equal(sanitizeNextPath("https://evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("//evil.com", "/portal"), "/portal");
  assert.equal(sanitizeNextPath("/portal/request-project?package=gold", "/portal"), "/portal/request-project?package=gold");
});
