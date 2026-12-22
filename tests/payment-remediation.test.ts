import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import {
  canSubmitCustomerPayment,
  getCanonicalPaymentStateLabel,
  maskPaymentReference,
  normalizePaymentState,
  validateCustomerPaymentReport,
} from "../src/lib/payments/state-machine";
import { validateResendSenderConfig } from "../src/lib/email/config-validator";
import {
  mapResendWebhookEventToStatus,
  verifyResendWebhookSignature,
} from "../src/lib/email/resend-webhook";
import {
  renderPaymentInstructionsEmailContent,
  sendPaidReceiptEmail,
  sendPaymentInstructionsEmail,
  sendViaResend,
} from "../src/lib/email/quotations";
import { buildPaymentsCsv } from "../src/lib/admin/csv";
import { buildInvoiceReceiptPdfBuffer } from "../src/lib/pdf/documents";
import { getPrivacyPolicySections, getTermsSections } from "../src/config/legal";

test("1-3: Payment state machine transitions & customer submission eligibility", () => {
  assert.equal(normalizePaymentState({ quotationStatus: "pending" }), "instructions_not_sent");
  assert.equal(normalizePaymentState({ quotationStatus: "payment_instructions_sent" }), "instructions_sent");
  assert.equal(normalizePaymentState({ paymentStatus: "payment_reported" }), "payment_reported");
  assert.equal(
    normalizePaymentState({ paymentStatus: "instructions_sent", hasPendingSubmission: true }),
    "awaiting_admin_verification"
  );
  assert.equal(
    normalizePaymentState({ quotationStatus: "paid", paymentStatus: "paid", totalVerifiedPaidInr: 15000, firstMonthTotalInr: 15000 }),
    "paid"
  );
  assert.equal(
    normalizePaymentState({ quotationStatus: "paid", paymentStatus: "paid", totalVerifiedPaidInr: 5000, firstMonthTotalInr: 15000 }),
    "partially_paid"
  );
  assert.equal(normalizePaymentState({ paymentStatus: "payment_rejected" }), "payment_rejected");
  assert.equal(normalizePaymentState({ paymentStatus: "refunded" }), "refunded");
  assert.equal(normalizePaymentState({ quotationStatus: "cancelled" }), "cancelled");

  assert.equal(
    getCanonicalPaymentStateLabel("awaiting_admin_verification", "en").label,
    "Submitted — Awaiting Admin Verification"
  );
  assert.equal(
    getCanonicalPaymentStateLabel("awaiting_admin_verification", "fr").label,
    "Soumis — En attente de vérification admin"
  );

  assert.equal(canSubmitCustomerPayment({ paymentStatus: "instructions_sent" }), true);
  assert.equal(canSubmitCustomerPayment({ paymentStatus: "partially_paid" }), true);
  assert.equal(canSubmitCustomerPayment({ paymentStatus: "payment_rejected" }), true);
  assert.equal(canSubmitCustomerPayment({ paymentStatus: "paid" }), false);
  assert.equal(canSubmitCustomerPayment({ paymentStatus: "cancelled" }), false);
  assert.equal(canSubmitCustomerPayment({ paymentStatus: "refunded" }), false);
});

test("4-7: Customer payment submission validation, currency check, anti-credential filter & UTR masking", () => {
  const quoteId = "11111111-2222-3333-4444-555555555555";
  const today = new Date().toISOString().slice(0, 10);

  const valid = validateCustomerPaymentReport({
    quotationId: quoteId,
    amountPaidInr: 14999,
    currency: "INR",
    paymentMethod: "UPI",
    paymentDate: today,
    utrReference: "412345678901",
    payerName: "Arjun Mehta",
    customerNote: "Paid via GPay",
  });
  assert.equal(valid.ok, true);

  const badCurrency = validateCustomerPaymentReport({
    quotationId: quoteId,
    amountPaidInr: 500,
    currency: "USD",
    paymentMethod: "Card",
    paymentDate: today,
    utrReference: "412345678901",
  });
  assert.equal(badCurrency.ok, false);
  if (!badCurrency.ok) assert.equal(badCurrency.code, "CURRENCY_MISMATCH");

  const future = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
  const badFuture = validateCustomerPaymentReport({
    quotationId: quoteId,
    amountPaidInr: 1000,
    currency: "INR",
    paymentMethod: "UPI",
    paymentDate: future,
    utrReference: "412345678901",
  });
  assert.equal(badFuture.ok, false);

  for (const sensitive of ["my UPI PIN is 1234", "OTP code 998812", "CVV 456", "net banking password abc"]) {
    const blocked = validateCustomerPaymentReport({
      quotationId: quoteId,
      amountPaidInr: 1000,
      currency: "INR",
      paymentMethod: "UPI",
      paymentDate: today,
      utrReference: "412345678901",
      customerNote: sensitive,
    });
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.equal(blocked.code, "SENSITIVE_CREDENTIALS_REJECTED");
  }

  assert.equal(maskPaymentReference("412345678901"), "4123****8901");
  assert.equal(maskPaymentReference("UTR001"), "**R001");
  assert.equal(maskPaymentReference(""), "");
});

test("11-14: Resend sender diagnostics, webmail guard, Svix webhook HMAC & event mapping", async () => {
  const missing = validateResendSenderConfig({});
  assert.equal(missing.statusCode, "missing_configuration");

  const onboarding = validateResendSenderConfig({
    RESEND_API_KEY: "re_test_123",
    EMAIL_FROM: "STARKVEN <onboarding@resend.dev>",
  });
  assert.equal(onboarding.statusCode, "testing_sender_restricted");
  assert.equal(onboarding.canSendToExternalCustomers, false);

  const gmailBlocked = validateResendSenderConfig({
    RESEND_API_KEY: "re_test_123",
    EMAIL_FROM: "STARKVEN <starkventech@gmail.com>",
  });
  assert.equal(gmailBlocked.statusCode, "webmail_domain_blocked");

  const ready = validateResendSenderConfig({
    RESEND_API_KEY: "re_test_123",
    EMAIL_FROM: "STARKVEN <billing@starkventechnologies.com>",
    RESEND_WEBHOOK_SECRET: "whsec_dGVzdHNlY3JldGtleQ==",
  });
  assert.equal(ready.statusCode, "ready_custom_domain");
  assert.equal(ready.canSendToExternalCustomers, true);

  // sendViaResend blocks unauthorized webmail without touching network
  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  process.env.RESEND_API_KEY = "re_test_123";
  process.env.EMAIL_FROM = "STARKVEN <owner@gmail.com>";
  try {
    const blockedSend = await sendViaResend({
      to: "client@example.com",
      emailType: "payment_instructions",
      subject: "Test",
      html: "<p>Hi</p>",
      text: "Hi",
    });
    assert.equal(blockedSend.status, "failed");
    assert.equal(blockedSend.diagnosticsCode, "webmail_domain_blocked");
  } finally {
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    else delete process.env.RESEND_API_KEY;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
    else delete process.env.EMAIL_FROM;
  }

  // Webhook Svix HMAC verification
  const rawSecret = Buffer.from("super-secret-svix-signing-key").toString("base64");
  const whsec = `whsec_${rawSecret}`;
  const svixId = "msg_test_001";
  const svixTimestamp = String(Math.floor(Date.now() / 1000));
  const rawBody = JSON.stringify({
    type: "email.delivered",
    data: { email_id: "re_msg_999" },
  });
  const sig = createHmac("sha256", Buffer.from(rawSecret, "base64"))
    .update(`${svixId}.${svixTimestamp}.${rawBody}`)
    .digest("base64");

  assert.equal(
    verifyResendWebhookSignature({
      rawBody,
      svixId,
      svixTimestamp,
      svixSignature: `v1,${sig}`,
      webhookSecret: whsec,
    }),
    true
  );
  assert.equal(
    verifyResendWebhookSignature({
      rawBody: `${rawBody}tampered`,
      svixId,
      svixTimestamp,
      svixSignature: `v1,${sig}`,
      webhookSecret: whsec,
    }),
    false
  );

  assert.equal(mapResendWebhookEventToStatus("email.delivered"), "delivered");
  assert.equal(mapResendWebhookEventToStatus("email.delivery_delayed"), "delivery_delayed");
  assert.equal(mapResendWebhookEventToStatus("email.bounced"), "bounced");
  assert.equal(mapResendWebhookEventToStatus("email.failed"), "failed");
});

test("15-19: Payment instructions EN/FR + inline QR, masked receipt emails, masked CSV & French PDF", async () => {
  const renderedFr = renderPaymentInstructionsEmailContent({
    quotationId: "q-123",
    quoteRef: "SVQ-20261208-009",
    customerName: "Camille Laurent",
    packageName: "Growth Package",
    amountPayableInr: 24999,
    recurringMonthlyInr: 9999,
    method: "UPI",
    instructions: "Pay using official STARKVEN QR and submit UTR.",
    details: { upiId: "starkven@icici", upiPayeeName: "STARKVEN Technologies" },
    qrImageSrc: "cid:starkven-upi-qr",
    lang: "fr",
  });
  assert.ok(renderedFr.subject.includes("SVQ-20261208-009"));
  assert.ok(renderedFr.html.includes("cid:starkven-upi-qr"));
  assert.ok(renderedFr.html.includes("starkven@icici"));
  assert.ok(renderedFr.html.includes("PIN UPI"));

  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  const prevFetch = globalThis.fetch;
  process.env.RESEND_API_KEY = "re_test_123";
  process.env.EMAIL_FROM = "STARKVEN <billing@starkventechnologies.com>";

  const payloads: Array<Record<string, unknown>> = [];
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    payloads.push(JSON.parse(String(init?.body || "{}")));
    return new Response(JSON.stringify({ id: "re_ok_1" }), { status: 200 });
  }) as typeof fetch;

  try {
    await sendPaymentInstructionsEmail({
      quotationId: "q-123",
      quoteRef: "SVQ-20261208-009",
      customerName: "Asha Nair",
      customerEmail: "asha@example.com",
      amountPayableInr: 24999,
      method: "UPI",
      instructions: "Scan attached QR and submit UTR.",
      details: { upiId: "starkven@icici" },
      qrAttachment: {
        filename: "qr.png",
        content: Buffer.from("png").toString("base64"),
        content_id: "starkven-upi-qr",
      },
      lang: "en",
    });

    assert.equal(Array.isArray(payloads[0]?.attachments), true);

    await sendPaidReceiptEmail({
      quotationId: "q-123",
      invoiceId: "inv-1",
      billingId: "STKV99",
      quoteRef: "SVQ-20261208-009",
      customerName: "Asha Nair",
      customerEmail: "asha@example.com",
      amountReceivedInr: 24999,
      recurringMonthlyInr: 9999,
      paymentDate: "2026-12-08",
      paymentMethod: "UPI",
      paymentReference: "412345678901",
      lang: "en",
    });

    const receiptHtml = String(payloads[1]?.html || "");
    assert.ok(receiptHtml.includes("4123****8901"));
    assert.equal(receiptHtml.includes("412345678901"), false);
  } finally {
    globalThis.fetch = prevFetch;
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    else delete process.env.RESEND_API_KEY;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
    else delete process.env.EMAIL_FROM;
  }

  const csv = buildPaymentsCsv([
    {
      paymentReference: "412345678901",
      billingId: "STKV99",
      quotationRef: "SVQ-20261208-009",
      customerName: "Asha Nair",
      customerEmail: "asha@example.com",
      amountInr: 24999,
      currency: "INR",
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      paymentDate: "2026-12-08",
    },
  ]);
  assert.ok(csv.includes("4123****8901"));
  assert.equal(csv.includes("412345678901"), false);

  const frPdf = await buildInvoiceReceiptPdfBuffer({
    billingId: "STKV99",
    quoteRef: "SVQ-20261208-009",
    issuedAt: "2026-12-08T10:00:00Z",
    paymentDate: "2026-12-08",
    paymentMethod: "UPI",
    paymentReference: "412345678901",
    customerName: "Camille Laurent",
    customerEmail: "camille@example.com",
    businessName: "Maison Éclat",
    phone: "+33 6 00 00 00 00",
    packageName: "Forfait Croissance",
    amountReceivedInr: 24999,
    oneTimeTotalInr: 20000,
    recurringMonthlyInr: 9999,
    taxInr: 0,
    items: [],
    lang: "fr",
  });
  assert.ok(frPdf.byteLength > 500);
});

test("20: Privacy Policy & Terms expose bilingual Google Forms payment verification, business record retention & review flags", () => {
  const privacyEn = getPrivacyPolicySections("en");
  const privacyFr = getPrivacyPolicySections("fr");
  assert.ok(privacyEn.sections.length >= 5);
  assert.ok(privacyFr.sections.length >= 5);
  assert.ok(privacyEn.sections.some((s) => s.body.join(" ").includes("Google Form")));
  assert.ok(privacyEn.sections.some((s) => s.body.join(" ").includes("UPI PINs")));
  assert.ok(privacyEn.sections.some((s) => s.body.join(" ").includes("business")));

  const termsEn = getTermsSections("en");
  const termsFr = getTermsSections("fr");
  assert.ok(termsEn.sections.length >= 6);
  assert.ok(termsFr.sections.length >= 6);
  assert.equal(termsEn.sections.some((s) => s.needsLegalReview === true), true);
  assert.equal(termsFr.sections.some((s) => s.needsLegalReview === true), true);
});

test("21-22: Recipient email validation rejects malformed addresses & rendered email covers complete Phase 3 breakdown", async () => {
  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  const prevFetch = globalThis.fetch;
  process.env.RESEND_API_KEY = "re_test_123";
  process.env.EMAIL_FROM = "STARKVEN <billing@starkventechnologies.com>";

  let fetchCalled = false;
  globalThis.fetch = (async () => {
    fetchCalled = true;
    return new Response(JSON.stringify({ id: "unexpected" }), { status: 200 });
  }) as typeof fetch;

  try {
    const emptyRecipient = await sendViaResend({
      to: "",
      emailType: "payment_instructions",
      subject: "Test",
      html: "<p>Test</p>",
      text: "Test",
    });
    assert.equal(emptyRecipient.status, "failed");
    assert.equal(fetchCalled, false);

    const invalidRecipient = await sendViaResend({
      to: "not-an-email-address",
      emailType: "payment_instructions",
      subject: "Test",
      html: "<p>Test</p>",
      text: "Test",
    });
    assert.equal(invalidRecipient.status, "failed");
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = prevFetch;
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    else delete process.env.RESEND_API_KEY;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
    else delete process.env.EMAIL_FROM;
  }

  const fullEmail = renderPaymentInstructionsEmailContent({
    quotationId: "q-phase3",
    quoteRef: "SVQ-20261208-P3",
    customerName: "Rohan Kulkarni",
    businessName: "Kulkarni Foods Pvt Ltd",
    packageName: "Growth Package",
    setupFeeInr: 12000,
    selectedServices: [
      { service_name: "Instagram Reels Pack", billing_type: "monthly", quantity: 4, line_total_inr: 4000 },
    ],
    amountPayableInr: 18999,
    recurringMonthlyInr: 8999,
    method: "UPI",
    deadline: "2026-12-15",
    instructions: "Transfer exact INR total and submit UTR in portal.",
    details: { upiId: "starkven@icici", upiPayeeName: "STARKVEN Technologies" },
    qrImageSrc: "cid:starkven-upi-qr",
    lang: "en",
  });

  assert.ok(fullEmail.html.includes("Kulkarni Foods Pvt Ltd"));
  assert.ok(fullEmail.html.includes("12,000"));
  assert.ok(fullEmail.html.includes("Instagram Reels Pack"));
  assert.ok(fullEmail.html.includes("8,999"));
  assert.ok(fullEmail.html.includes("18,999"));
  assert.ok(fullEmail.html.includes("2026-12-15"));
  assert.ok(fullEmail.html.includes("starkven@icici"));
  assert.ok(fullEmail.html.includes("STARKVEN Technologies"));
  assert.ok(fullEmail.html.includes("cid:starkven-upi-qr"));
  assert.ok(fullEmail.html.includes("milestones will activate"));
  assert.equal(fullEmail.html.includes("/admin/"), false);
  assert.ok(fullEmail.text.includes("Kulkarni Foods Pvt Ltd"));
  assert.ok(fullEmail.text.includes("Instagram Reels Pack"));
});
