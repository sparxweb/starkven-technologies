import test from "node:test";
import assert from "node:assert/strict";
import { AGENCY_PACKAGES, findPackageByQuery } from "../src/config/packages";
import {
  BUDGET_OPTIONS,
  parsePackageQuery,
  validateContactPayload,
} from "../src/lib/validation/contact";

test("approved package prices match Launch, Growth, and Gold specifications", () => {
  const launch = AGENCY_PACKAGES.find((p) => p.slug === "launch");
  const growth = AGENCY_PACKAGES.find((p) => p.slug === "growth");
  const gold = AGENCY_PACKAGES.find((p) => p.slug === "gold");

  assert.equal(launch?.setupFeeInr, 4999);
  assert.equal(launch?.monthlyFeeInr, 17999);
  assert.equal(launch?.regularMonthlyFeeInr, 24999);
  assert.equal(growth?.setupFeeInr, 9999);
  assert.equal(growth?.monthlyFeeInr, 29999);
  assert.equal(growth?.regularMonthlyFeeInr, 39999);
  assert.equal(gold?.setupFeeInr, 19999);
  assert.equal(gold?.monthlyFeeInr, 44999);
  assert.equal(gold?.regularMonthlyFeeInr, 59999);
});

test("parsePackageQuery resolves launch, growth, gold and rejects invalid values", () => {
  assert.equal(parsePackageQuery({ package: "launch" })?.name, "STARKVEN Launch");
  assert.equal(parsePackageQuery({ package: "growth" })?.name, "STARKVEN Growth");
  assert.equal(parsePackageQuery({ package: "gold" })?.name, "STARKVEN Gold");
  assert.equal(findPackageByQuery("unknown-tier"), null);
  assert.equal(parsePackageQuery({ package: "unknown-tier" }), null);
});

test("validateContactPayload enforces independent Estimated Budget and optional Package Interested In", () => {
  const missingBudget = validateContactPayload({
    fullName: "Ananya Rao",
    businessName: "Rao Academy",
    email: "ananya@raoacademy.example",
    phone: "+91 98765 43210",
    service: "Multiple Services",
    estimatedBudget: "",
    packageInterested: "STARKVEN Growth",
    message: "Looking for an admission website with 30 monthly posts and 10 reels.",
    privacyAccepted: true,
  });
  assert.equal(missingBudget.valid, false);
  assert.ok(missingBudget.errors.estimatedBudget);

  const valid = validateContactPayload({
    fullName: "Ananya Rao",
    businessName: "Rao Academy",
    email: "ananya@raoacademy.example",
    phone: "+1 415 555 2671",
    service: "Multiple Services",
    estimatedBudget: BUDGET_OPTIONS[2],
    packageInterested: "STARKVEN Gold",
    websiteUrl: "https://raoacademy.example",
    preferredContact: "WhatsApp",
    message: "Looking for an admission website with 30 monthly posts and 10 reels.",
    privacyAccepted: true,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.selectedPackage?.name, "STARKVEN Gold");
});
