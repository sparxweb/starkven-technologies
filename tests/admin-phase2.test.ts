import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { matchesSearchTerms, paginateItems } from "@/lib/admin/filters";
import { evaluateInvoicePdfAccess } from "@/lib/billing/invoice-access";

test("evaluateInvoicePdfAccess blocks unauthenticated and unverified callers", () => {
  const unauth = evaluateInvoicePdfAccess({
    hasUser: false,
    emailVerified: false,
    invoiceFound: false,
    invoiceCustomerId: null,
    userId: null,
    isAdmin: false,
    invoiceStatus: null,
  });
  assert.equal(unauth.allowed, false);
  assert.equal(unauth.status, 401);

  const unverified = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: false,
    invoiceFound: true,
    invoiceCustomerId: "cust-1",
    userId: "cust-1",
    isAdmin: false,
    invoiceStatus: "paid",
  });
  assert.equal(unverified.allowed, false);
  assert.equal(unverified.status, 403);
});

test("evaluateInvoicePdfAccess prevents customer from accessing another customer's invoice", () => {
  const denied = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: true,
    invoiceFound: true,
    invoiceCustomerId: "cust-owner",
    userId: "cust-other",
    isAdmin: false,
    invoiceStatus: "paid",
  });
  assert.equal(denied.allowed, false);
  assert.equal(denied.status, 403);
});

test("evaluateInvoicePdfAccess allows owning customer and admin for paid invoices, rejects unpaid", () => {
  const unpaid = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: true,
    invoiceFound: true,
    invoiceCustomerId: "cust-1",
    userId: "cust-1",
    isAdmin: false,
    invoiceStatus: "unpaid",
  });
  assert.equal(unpaid.allowed, false);
  assert.equal(unpaid.status, 409);

  const ownerOk = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: true,
    invoiceFound: true,
    invoiceCustomerId: "cust-1",
    userId: "cust-1",
    isAdmin: false,
    invoiceStatus: "paid",
  });
  assert.equal(ownerOk.allowed, true);
  assert.equal(ownerOk.status, 200);

  const adminOk = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: true,
    invoiceFound: true,
    invoiceCustomerId: "cust-1",
    userId: "admin-1",
    isAdmin: true,
    invoiceStatus: "paid",
  });
  assert.equal(adminOk.allowed, true);
  assert.equal(adminOk.status, 200);
});

test("paginateItems and matchesSearchTerms handle bounds and multi-field filtering", () => {
  const data = Array.from({ length: 32 }, (_, idx) => idx + 1);
  const page2 = paginateItems(data, 2, 15);
  assert.equal(page2.totalItems, 32);
  assert.equal(page2.totalPages, 3);
  assert.equal(page2.safePage, 2);
  assert.deepEqual(page2.items, data.slice(15, 30));

  const clamped = paginateItems(data, 99, 15);
  assert.equal(clamped.safePage, 3);
  assert.deepEqual(clamped.items, [31, 32]);

  assert.equal(
    matchesSearchTerms(["STARKVEN Client", "client@example.com", "BIL123"], "bil123"),
    true
  );
  assert.equal(
    matchesSearchTerms(["STARKVEN Client", "client@example.com", "BIL123"], "missing"),
    false
  );
});

test("AdminSettingsPage removes outdated manual SQL role snippet and retry API blocks duplicate/max retries", () => {
  const settingsPage = fs.readFileSync(
    path.join(process.cwd(), "src/app/admin/settings/page.tsx"),
    "utf8"
  );
  const retryRoute = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/admin/email-logs/[id]/retry/route.ts"),
    "utf8"
  );

  assert.equal(settingsPage.includes("set role = 'admin'"), false);
  assert.match(retryRoute, /requireAdminContext/);
  assert.match(retryRoute, /currentStatus === "sent"/);
  assert.match(retryRoute, /retryCount >= maxRetries/);
});
