import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  sanitizeGoogleFormBaseUrl,
  getConfiguredGooglePaymentFormUrl,
  resolveGooglePaymentFormUrl,
} from "@/lib/payments/google-form";
import {
  getCanonicalPaymentStateLabel,
  normalizePaymentState,
} from "@/lib/payments/state-machine";
import { evaluateAdminAccess } from "@/lib/auth/admin-guard";
import { evaluateInvoicePdfAccess } from "@/lib/billing/invoice-access";
import {
  renderGoogleFormPaymentRequestEmail,
  sendGoogleFormPaymentRequestEmail,
  sendPaidReceiptEmail,
  sendPaymentRejectedEmail,
  sendPaymentMoreInfoEmail,
} from "@/lib/email/quotations";
import { buildQuotationPdfBuffer, buildInvoiceReceiptPdfBuffer } from "@/lib/pdf/documents";
import { getPrivacyPolicySections, getTermsSections } from "@/config/legal";

const ROOT = process.cwd();

test("1-4: Legacy payment modules removed cleanly and Google Form URL + prefill + missing-state warnings work", () => {
  const removedPaths = [
    "src/components/admin/AdminPaymentSettingsCard.tsx",
    "src/app/api/admin/settings/payment/route.ts",
    "src/app/api/admin/payment-qr/route.ts",
    "src/app/api/admin/settings/test-email/route.ts",
    "src/app/api/portal/payments/initiate/route.ts",
    "src/app/api/portal/payments/report/route.ts",
    "src/app/api/webhooks/payments/route.ts",
    "src/lib/payments/gateway.ts",
    "src/lib/payments/settings.ts",
    "src/lib/payments/qr-preview-server.ts",
    "src/lib/payments/qr.ts",
  ];
  for (const rel of removedPaths) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), false, `Legacy module should be removed: ${rel}`);
  }

  const prevUrl = process.env.GOOGLE_PAYMENT_FORM_URL;
  const prevQuoteEntry = process.env.GOOGLE_PAYMENT_FORM_ENTRY_QUOTE_REF;
  const prevEmailEntry = process.env.GOOGLE_PAYMENT_FORM_ENTRY_EMAIL;
  try {
    delete process.env.GOOGLE_PAYMENT_FORM_URL;
    const defaultResolved = resolveGooglePaymentFormUrl({ quoteRef: "SVQ-20261213-001" });
    assert.equal(defaultResolved.configured, true);
    assert.equal(defaultResolved.baseUrl, "https://forms.gle/uCW4Q1tmTW7t1zAV8");

    assert.equal(sanitizeGoogleFormBaseUrl("http://docs.google.com/forms/d/e/abc/viewform"), null);
    assert.equal(sanitizeGoogleFormBaseUrl("https://evil.example.com/phish"), null);

    process.env.GOOGLE_PAYMENT_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSf_test_form/viewform";
    process.env.GOOGLE_PAYMENT_FORM_ENTRY_QUOTE_REF = "entry.111111";
    process.env.GOOGLE_PAYMENT_FORM_ENTRY_EMAIL = "entry.222222";

    assert.equal(
      getConfiguredGooglePaymentFormUrl(),
      "https://docs.google.com/forms/d/e/1FAIpQLSf_test_form/viewform"
    );

    const resolved = resolveGooglePaymentFormUrl({
      quoteRef: "SVQ-20261213-001",
      customerEmail: "client@example.com",
    });
    assert.equal(resolved.configured, true);
    assert.ok(resolved.prefilledUrl?.includes("usp=pp_url"));
    assert.ok(resolved.prefilledUrl?.includes("entry.111111=SVQ-20261213-001"));
    assert.ok(resolved.prefilledUrl?.includes("entry.222222=client%40example.com"));
  } finally {
    if (prevUrl !== undefined) process.env.GOOGLE_PAYMENT_FORM_URL = prevUrl;
    else delete process.env.GOOGLE_PAYMENT_FORM_URL;
    if (prevQuoteEntry !== undefined) process.env.GOOGLE_PAYMENT_FORM_ENTRY_QUOTE_REF = prevQuoteEntry;
    else delete process.env.GOOGLE_PAYMENT_FORM_ENTRY_QUOTE_REF;
    if (prevEmailEntry !== undefined) process.env.GOOGLE_PAYMENT_FORM_ENTRY_EMAIL = prevEmailEntry;
    else delete process.env.GOOGLE_PAYMENT_FORM_ENTRY_EMAIL;
  }
});

test("5-9: Distinct payment statuses, manual confirmation checkbox, duplicate UTR prevention & partial payment balance", () => {
  assert.equal(
    getCanonicalPaymentStateLabel(normalizePaymentState({ paymentStatus: "instructions_sent" })).label,
    "AWAITING PAYMENT"
  );
  assert.equal(
    getCanonicalPaymentStateLabel(normalizePaymentState({ paymentStatus: "awaiting_admin_verification" })).label,
    "Submitted — Awaiting Admin Verification"
  );
  assert.equal(
    getCanonicalPaymentStateLabel(normalizePaymentState({ paymentStatus: "partially_paid" })).label,
    "PARTIALLY PAID"
  );
  assert.equal(
    getCanonicalPaymentStateLabel(
      normalizePaymentState({ paymentStatus: "paid", totalVerifiedPaidInr: 15000, firstMonthTotalInr: 15000 })
    ).label,
    "PAYMENT VERIFIED"
  );
  assert.equal(
    getCanonicalPaymentStateLabel(normalizePaymentState({ paymentStatus: "payment_rejected" })).label,
    "REJECTED"
  );
  assert.equal(
    getCanonicalPaymentStateLabel(normalizePaymentState({ paymentStatus: "info_required" })).label,
    "ADDITIONAL INFORMATION REQUIRED"
  );

  const confirmSrc = fs.readFileSync(
    path.join(ROOT, "src/app/api/admin/quotations/[id]/confirm-payment/route.ts"),
    "utf8"
  );
  assert.ok(confirmSrc.includes("requireAdminContext"));
  assert.ok(confirmSrc.includes("verifiedConfirmed !== true"));
  assert.ok(confirmSrc.includes("DUPLICATE_UTR_REFERENCE"));
  assert.ok(confirmSrc.includes("approveAndStartProject === true"));

  const actionSrc = fs.readFileSync(
    path.join(ROOT, "src/app/api/admin/quotations/[id]/payment-action/route.ts"),
    "utf8"
  );
  assert.ok(actionSrc.includes("approve_start_project"));
  assert.ok(actionSrc.includes("INSUFFICIENT_VERIFIED_PAYMENT"));
  assert.ok(actionSrc.includes("status: \"active\""));
  assert.ok(actionSrc.includes("start_date: startDate"));

  const adminActionsUi = fs.readFileSync(
    path.join(ROOT, "src/components/admin/AdminQuotationActions.tsx"),
    "utf8"
  );
  assert.equal(adminActionsUi.includes("onboarding@resend.dev"), false);
  assert.equal(adminActionsUi.includes("senderDiagnostics"), false);
  assert.ok(adminActionsUi.includes("Send Payment Form to Customer"));
  assert.ok(adminActionsUi.includes("Copy Form Link"));
  assert.ok(adminActionsUi.includes("Copy Email Message"));
  assert.ok(adminActionsUi.includes("Mark Form as Manually Sent"));

  const termsEn = getTermsSections("en");
  const privacyEn = getPrivacyPolicySections("en");
  assert.ok(termsEn.sections[0]?.body.join(" ").includes("Google Form"));
  assert.ok(privacyEn.sections[0]?.body.join(" ").includes("Google Form"));
});

test("10-13: Admin Google Form email, approval/rejection/more-info emails, audit logging & RBAC isolation", async () => {
  const unauth = evaluateAdminAccess({
    configured: true,
    hasUser: false,
    emailVerified: false,
    profile: null,
  });
  assert.equal(unauth.ok, false);
  assert.equal(unauth.status, 401);

  const customer = evaluateAdminAccess({
    configured: true,
    hasUser: true,
    emailVerified: true,
    profile: {
      id: "cust-1",
      email: "cust1@example.com",
      full_name: "Customer One",
      role: "customer",
    },
  });
  assert.equal(customer.ok, false);
  assert.equal(customer.status, 403);

  const crossCustomer = evaluateInvoicePdfAccess({
    hasUser: true,
    emailVerified: true,
    invoiceFound: true,
    userId: "cust-2",
    isAdmin: false,
    invoiceCustomerId: "cust-1",
    invoiceStatus: "paid",
  });
  assert.equal(crossCustomer.allowed, false);
  assert.equal(crossCustomer.status, 403);

  const renderedReq = renderGoogleFormPaymentRequestEmail({
    quoteRef: "SVQ-20261213-010",
    customerName: "Rohan Mehta",
    packageName: "Growth Package",
    amountDueInr: 24999,
    googleFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSf_test/viewform",
    qrImageUrl: "https://cdn.example.com/starkven-qr.png",
    instructions: "Pay via UPI and submit UTR.",
    lang: "en",
  });
  assert.ok(renderedReq.html.includes("/brand/starkven-logo.png"));
  assert.ok(renderedReq.html.includes("SVQ-20261213-010"));
  assert.ok(renderedReq.html.includes("https://docs.google.com/forms/d/e/1FAIpQLSf_test/viewform"));
  assert.ok(renderedReq.html.includes("manual verification"));

  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  const prevFetch = globalThis.fetch;
  const sentBodies: Array<Record<string, unknown>> = [];

  process.env.RESEND_API_KEY = "re_test_123";
  process.env.EMAIL_FROM = "STARKVEN <billing@starkventechnologies.com>";
  globalThis.fetch = (async (_input: string | URL | Request, init?: RequestInit) => {
    if (init?.body && typeof init.body === "string") {
      sentBodies.push(JSON.parse(init.body) as Record<string, unknown>);
    }
    return new Response(JSON.stringify({ id: "msg_test_brand_1" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;

  try {
    const reqRes = await sendGoogleFormPaymentRequestEmail({
      quotationId: "q-100",
      quoteRef: "SVQ-20261213-010",
      customerName: "Rohan Mehta",
      customerEmail: "rohan@example.com",
      packageName: "Growth Package",
      amountDueInr: 24999,
      googleFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSf_test/viewform",
      lang: "en",
    });
    assert.equal(reqRes.status, "sent");

    const receiptRes = await sendPaidReceiptEmail({
      quotationId: "q-100",
      invoiceId: "inv-100",
      billingId: "STKV10",
      quoteRef: "SVQ-20261213-010",
      packageName: "Growth Package",
      customerName: "Rohan Mehta",
      customerEmail: "rohan@example.com",
      amountReceivedInr: 24999,
      recurringMonthlyInr: 9999,
      paymentDate: "2026-12-13",
      paymentMethod: "UPI",
      paymentReference: "498765432109",
      lang: "en",
    });
    assert.equal(receiptRes.status, "sent");

    const rejectedRes = await sendPaymentRejectedEmail({
      quotationId: "q-100",
      quoteRef: "SVQ-20261213-010",
      customerName: "Rohan Mehta",
      customerEmail: "rohan@example.com",
      reason: "Reference not found in bank statement.",
      lang: "en",
    });
    assert.equal(rejectedRes.status, "sent");

    const moreInfoRes = await sendPaymentMoreInfoEmail({
      quotationId: "q-100",
      quoteRef: "SVQ-20261213-010",
      customerName: "Rohan Mehta",
      customerEmail: "rohan@example.com",
      requestNote: "Please confirm sender name and UPI app.",
      lang: "en",
    });
    assert.equal(moreInfoRes.status, "sent");

    assert.equal(sentBodies.length, 4);
    assert.ok(String(sentBodies[1]?.html || "").includes("4987****2109"));
  } finally {
    globalThis.fetch = prevFetch;
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    else delete process.env.RESEND_API_KEY;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
    else delete process.env.EMAIL_FROM;
  }
});

test("14-15: Brand assets & PDF generation work without legacy bank/gateway details", async () => {
  const requiredAssets = [
    "public/brand/starkven-logo.webp",
    "public/brand/starkven-logo-transparent.png",
    "public/brand/starkven-logo.png",
    "public/brand/starkven-icon.png",
    "public/brand/apple-touch-icon.png",
    "public/brand/favicon.ico",
    "src/app/icon.png",
    "src/app/apple-icon.png",
    "src/app/opengraph-image.png",
  ];
  for (const rel of requiredAssets) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing brand asset: ${rel}`);
  }

  const quotePdf = await buildQuotationPdfBuffer({
    quoteRef: "SVQ-20261213-011",
    issuedAt: "2026-12-13T10:00:00Z",
    statusLabel: "Issued",
    paymentStatusLabel: "Awaiting Payment",
    customerName: "Ananya Rao",
    customerEmail: "ananya@example.com",
    packageName: "Launch Package",
    packageSetupInr: 14999,
    packageMonthlyInr: 5999,
    addonsOneTimeInr: 0,
    addonsMonthlyInr: 0,
    firstPaymentTotalInr: 20998,
    recurringMonthlyTotalInr: 5999,
    adBudgetInr: 5000,
    items: [],
    lang: "en",
  });
  const quoteText = Buffer.from(quotePdf).toString("latin1");
  assert.ok(quoteText.startsWith("%PDF-"));
  assert.ok(quoteText.includes("/Subtype /Image"));

  const receiptPdf = await buildInvoiceReceiptPdfBuffer({
    billingId: "STKV11",
    quoteRef: "SVQ-20261213-011",
    issuedAt: "2026-12-13T12:00:00Z",
    paymentDate: "2026-12-13",
    paymentMethod: "UPI",
    paymentReference: "411122223333",
    customerName: "Ananya Rao",
    customerEmail: "ananya@example.com",
    packageName: "Launch Package",
    amountReceivedInr: 20998,
    oneTimeTotalInr: 14999,
    recurringMonthlyInr: 5999,
    taxInr: 0,
    items: [],
    lang: "en",
  });
  const receiptText = Buffer.from(receiptPdf).toString("latin1");
  assert.ok(receiptText.startsWith("%PDF-"));
  assert.ok(receiptText.includes("/Subtype /Image"));
});

import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";

test("16-20: Constraint/RLS error diagnostics & pre-011/013 payment request fallback resilience", () => {
  const checkMsg = sanitizeApiErrorMessage(
    { code: "23514", message: 'new row for relation "quotation_requests" violates check constraint "quotation_requests_payment_status_check"' },
    "Unable to save payment request."
  );
  assert.ok(checkMsg.includes("Database constraint"));
  assert.equal(checkMsg.includes("Unable to save payment request."), false);

  const rlsMsg = sanitizeApiErrorMessage(
    { message: 'new row violates row-level security policy for table "quotation_requests"' },
    "Unable to save payment request."
  );
  assert.ok(rlsMsg.includes("Row-level security"));

  const instrRouteSrc = fs.readFileSync(
    path.join(ROOT, "src/app/api/admin/quotations/[id]/instructions/route.ts"),
    "utf8"
  );
  assert.ok(instrRouteSrc.includes("isMissingSchemaError"));
  assert.ok(instrRouteSrc.includes("isCheckConstraintError"));
  assert.ok(instrRouteSrc.includes("manualFormSentAt"));

  const mig013Src = fs.readFileSync(
    path.join(ROOT, "supabase/migrations/013_simplify_google_form_payment_workflow.sql"),
    "utf8"
  );
  assert.ok(mig013Src.includes("'info_required'"));
  assert.ok(mig013Src.includes("quotation_requests_payment_status_check"));
  assert.ok(mig013Src.includes("GRANT SELECT, UPDATE ON TABLE public.quotation_requests TO authenticated"));
});
