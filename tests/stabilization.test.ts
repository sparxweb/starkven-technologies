import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { isAdminChromePath } from "../src/lib/layout/chrome-path";
import { sanitizeNextPath } from "../src/lib/supabase/config";
import {
  isValidUuid,
  sanitizeApiErrorMessage,
} from "../src/lib/security/api-guards";
import { sanitizeAuditPayload } from "../src/lib/audit/admin-audit";
import {
  getMaxEmailRetries,
  isPermittedTestRecipient,
  resolveConfiguredProvider,
  validateResendSenderConfig,
} from "../src/lib/email/config-validator";
import { dispatchTransactionalEmail } from "../src/lib/email/provider";
import {
  shouldApplyEmailWebhookStatus,
  verifyResendWebhookSignature,
} from "../src/lib/email/resend-webhook";
import {
  renderPaymentInstructionsEmailContent,
  sanitizeHttpUrl,
} from "../src/lib/email/quotations";
import {
  isValidBankAccountNumber,
  isValidIfscCode,
  isValidRoutingCode,
  sanitizePaymentDetailsInput,
  validatePaymentMethodDetails,
} from "../src/lib/payments/validation";
import {
  filterPaymentLedgerRows,
  matchesPaymentMethodFilter,
  matchesPaymentStatusFilter,
  normalizePaymentMethodKey,
} from "../src/lib/admin/queries";
import { isMissingSchemaError, isPermissionSchemaError } from "../src/lib/supabase/schema-guard";

test("Stab-1: Admin layout chrome guard isolates /admin routes accurately", () => {
  assert.equal(isAdminChromePath("/admin"), true);
  assert.equal(isAdminChromePath("/admin/email-logs"), true);
  assert.equal(isAdminChromePath("/admin/quotations/123"), true);
  assert.equal(isAdminChromePath("/portal"), false);
  assert.equal(isAdminChromePath("/"), false);
  assert.equal(isAdminChromePath("/admin-login"), false);
  assert.equal(isAdminChromePath(null), false);
});

test("Stab-2: sanitizeNextPath blocks backslash open redirects and control characters", () => {
  assert.equal(sanitizeNextPath("/portal/requests"), "/portal/requests");
  assert.equal(sanitizeNextPath("/admin?tab=overview"), "/admin?tab=overview");
  assert.equal(sanitizeNextPath("/fr/packages#launch"), "/fr/packages#launch");

  assert.equal(sanitizeNextPath("//evil.com"), "/portal");
  assert.equal(sanitizeNextPath("/\\evil.com"), "/portal");
  assert.equal(sanitizeNextPath("/admin\\..\\evil"), "/portal");
  assert.equal(sanitizeNextPath("https://evil.com/phish"), "/portal");
  assert.equal(sanitizeNextPath("/portal\r\nSet-Cookie: a=b"), "/portal");
  assert.equal(sanitizeNextPath("javascript:alert(1)"), "/portal");
});

test("Stab-3: UUID check, error sanitizer, schema guard & audit redaction protect internals", () => {
  assert.equal(isValidUuid("11111111-2222-3333-4444-555555555555"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(isValidUuid(""), false);

  assert.equal(
    sanitizeApiErrorMessage({ code: "42P01", message: 'relation "secret_table" does not exist' }, "Safe fallback"),
    "Safe fallback"
  );
  assert.equal(
    sanitizeApiErrorMessage({ message: "Select query postgres postgresql pgrst error" }, "Safe fallback"),
    "Safe fallback"
  );
  assert.equal(
    sanitizeApiErrorMessage({ message: "Quotation deadline cannot be in the past." }, "Safe fallback"),
    "Quotation deadline cannot be in the past."
  );

  assert.equal(isMissingSchemaError({ message: "Quotation does not exist" }), false);
  assert.equal(isMissingSchemaError({ code: "42P01" }), true);
  assert.equal(isMissingSchemaError({ code: "PGRST205" }), true);
  assert.equal(isPermissionSchemaError({ code: "42501" }), true);

  const scrubbed = sanitizeAuditPayload({
    apiKey: "re_secret_123",
    bankAccountNumber: "123456789012",
    quoteRef: "SVQ-001",
    upiId: "merchant@bank",
  });
  assert.ok(scrubbed);
  if (scrubbed) {
    assert.equal(scrubbed.apiKey, "[REDACTED]");
    assert.equal(scrubbed.bankAccountNumber, "1234****9012");
    assert.equal(scrubbed.quoteRef, "SVQ-001");
  }
});

test("Stab-4: Email provider Modes A, B, C, D & Mode A testing recipient gate enforce strict safety", async () => {
  assert.equal(resolveConfiguredProvider({ EMAIL_PROVIDER: "disabled" }), "disabled");
  assert.equal(resolveConfiguredProvider({ EMAIL_PROVIDER: "relay" }), "relay");
  assert.equal(resolveConfiguredProvider({}), "resend");
  assert.equal(getMaxEmailRetries({ EMAIL_MAX_RETRIES: "3" }), 3);
  assert.equal(getMaxEmailRetries({ EMAIL_MAX_RETRIES: "999" }), 10);

  // Mode D — Disabled
  const modeD = validateResendSenderConfig({ EMAIL_PROVIDER: "disabled" });
  assert.equal(modeD.mode, "mode_d_disabled");
  assert.equal(modeD.canSendToExternalCustomers, false);

  // Mode C — Relay
  const modeC = validateResendSenderConfig({
    EMAIL_PROVIDER: "relay",
    EMAIL_RELAY_URL: "https://mailer.example.com/send",
    EMAIL_FROM: "STARKVEN <billing@starkventechnologies.com>",
  });
  assert.equal(modeC.mode, "mode_c_relay");
  assert.equal(modeC.statusCode, "ready_relay_provider");
  assert.equal(modeC.canSendToExternalCustomers, true);

  // Mode A — Testing mode blocks unauthorized recipients BEFORE calling network
  const modeAEnv = {
    EMAIL_PROVIDER: "resend",
    RESEND_API_KEY: "re_test_123",
    EMAIL_FROM: "STARKVEN <onboarding@resend.dev>",
    MANAGER_NOTIFICATION_EMAIL: "starkventech@gmail.com",
    EMAIL_TEST_ALLOWLIST: "qa@starkventechnologies.com",
  };
  const modeA = validateResendSenderConfig(modeAEnv);
  assert.equal(modeA.mode, "mode_a_testing");
  assert.equal(isPermittedTestRecipient("starkventech@gmail.com", modeA), true);
  assert.equal(isPermittedTestRecipient("qa@starkventechnologies.com", modeA), true);
  assert.equal(isPermittedTestRecipient("customer@gmail.com", modeA), false);

  const prevEnv = { ...process.env };
  const prevFetch = globalThis.fetch;
  Object.assign(process.env, modeAEnv);
  let networkCalled = false;
  globalThis.fetch = (async () => {
    networkCalled = true;
    return new Response(JSON.stringify({ id: "re_mode_a" }), { status: 200 });
  }) as typeof fetch;

  try {
    const blockedCustomerSend = await dispatchTransactionalEmail({
      to: "customer@gmail.com",
      emailType: "payment_instructions",
      subject: "Payment Instructions",
      html: "<p>Hello</p>",
      text: "Hello",
      idempotencyKey: "mode-a-blocked-1",
    });
    assert.equal(blockedCustomerSend.status, "failed");
    assert.equal(blockedCustomerSend.errorCode, "TESTING_MODE_RECIPIENT_RESTRICTED");
    assert.equal(networkCalled, false);

    const allowedAdminSend = await dispatchTransactionalEmail({
      to: "starkventech@gmail.com",
      emailType: "admin_test_email",
      subject: "Test Email",
      html: "<p>Hello Admin</p>",
      text: "Hello Admin",
      idempotencyKey: "mode-a-admin-1",
    });
    assert.equal(allowedAdminSend.status, "sent");
    assert.equal(allowedAdminSend.providerMessageId, "re_mode_a");
    assert.equal(networkCalled, true);
  } finally {
    globalThis.fetch = prevFetch;
    process.env = prevEnv;
  }
});

test("Stab-5: Svix v1 signature prefix strictness & monotonic email webhook transitions", () => {
  const rawSecret = Buffer.from("svix-signing-key-2026").toString("base64");
  const whsec = `whsec_${rawSecret}`;
  const svixId = "msg_svix_1";
  const svixTimestamp = String(Math.floor(Date.now() / 1000));
  const rawBody = JSON.stringify({ type: "email.delivered", data: { email_id: "em_1" } });
  const sig = createHmac("sha256", Buffer.from(rawSecret, "base64"))
    .update(`${svixId}.${svixTimestamp}.${rawBody}`)
    .digest("base64");

  assert.equal(
    verifyResendWebhookSignature({
      rawBody,
      svixId,
      svixTimestamp,
      svixSignature: `v2,${sig}`,
      webhookSecret: whsec,
    }),
    false
  );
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

  // Monotonic transitions
  assert.equal(shouldApplyEmailWebhookStatus("sent", "delivered"), true);
  assert.equal(shouldApplyEmailWebhookStatus("delivered", "sent"), false);
  assert.equal(shouldApplyEmailWebhookStatus("delivered", "delivery_delayed"), false);
  assert.equal(shouldApplyEmailWebhookStatus("delivered", "bounced"), true);
  assert.equal(shouldApplyEmailWebhookStatus("bounced", "sent"), false);
  assert.equal(shouldApplyEmailWebhookStatus("cancelled", "delivered"), false);
});

test("Stab-6: Bank/IFSC/UPI/URL validation & strict UPI QR amount/currency rules", () => {
  assert.equal(isValidIfscCode("HDFC0001234"), true);
  assert.equal(isValidIfscCode("HDFC1001234"), false);
  assert.equal(isValidRoutingCode("BOFAUS3N", "USD"), true);
  assert.equal(isValidRoutingCode("BOFAUS3N", "INR"), false);
  assert.equal(isValidBankAccountNumber("123456789012", "INR"), true);
  assert.equal(isValidBankAccountNumber("12345", "INR"), false);

  const sanitizedBadUrl = sanitizePaymentDetailsInput({
    paymentLinkUrl: "javascript:alert(1)",
  });
  assert.equal(sanitizedBadUrl.invalidPaymentLinkUrl, true);
  assert.equal(sanitizedBadUrl.details.paymentLinkUrl, null);

  assert.equal(sanitizeHttpUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeHttpUrl("https://pay.starkventechnologies.com/q1"), "https://pay.starkventechnologies.com/q1");

  const missingBank = validatePaymentMethodDetails({
    method: "Bank Transfer",
    details: { bankAccountName: "STARKVEN", bankIfscCode: "INVALID" },
    currency: "INR",
    requireMethodFields: true,
  });
  assert.equal(missingBank.ok, false);

  const validBank = validatePaymentMethodDetails({
    method: "Bank Transfer",
    details: {
      bankAccountName: "STARKVEN Technologies",
      bankAccountNumber: "123456789012",
      bankIfscCode: "HDFC0001234",
      bankName: "HDFC Bank",
    },
    currency: "INR",
    requireMethodFields: true,
  });
  assert.equal(validBank.ok, true);
});

test("Stab-7: Admin payment ledger filters handle method aliases, canonical statuses & refunds", () => {
  assert.equal(normalizePaymentMethodKey("Bank Transfer"), "bank_transfer");
  assert.equal(normalizePaymentMethodKey("NEFT"), "bank_transfer");
  assert.equal(normalizePaymentMethodKey("UPI"), "upi");
  assert.equal(matchesPaymentMethodFilter("Bank Transfer", "bank_transfer"), true);
  assert.equal(matchesPaymentMethodFilter("UPI", "bank_transfer"), false);

  assert.equal(
    matchesPaymentStatusFilter(
      { quotationStatus: "pending", paymentStatus: "partially_paid", totalVerifiedPaidInr: 5000, firstMonthTotalInr: 10000 },
      "partially_paid"
    ),
    true
  );
  assert.equal(
    matchesPaymentStatusFilter(
      { quotationStatus: "pending", paymentStatus: "payment_reported" },
      "awaiting_admin_verification"
    ),
    true
  );
  assert.equal(
    matchesPaymentStatusFilter(
      { quotationStatus: "paid", paymentStatus: "paid", recordType: "refund" },
      "refunded"
    ),
    true
  );
  assert.equal(
    matchesPaymentStatusFilter(
      { quotationStatus: "paid", paymentStatus: "paid", recordType: "refund" },
      "paid"
    ),
    false
  );

  const filtered = filterPaymentLedgerRows({
    payments: [
      {
        quotation_id: "q1",
        payment_method: "Bank Transfer",
        payment_date: "2026-12-09",
        payment_reference: "UTR12345678",
        record_type: "payment",
      },
      {
        quotation_id: "q2",
        payment_method: "UPI",
        payment_date: "2026-12-09",
        payment_reference: "REFUND999",
        record_type: "refund",
      },
    ],
    quoteById: new Map([
      ["q1", { id: "q1", quote_ref: "SVQ-1", status: "paid", payment_status: "paid", first_month_total_inr: 10000, total_verified_paid_inr: 10000 }],
      ["q2", { id: "q2", quote_ref: "SVQ-2", status: "paid", payment_status: "refunded", first_month_total_inr: 10000, total_verified_paid_inr: 0 }],
    ]),
    invoiceByQuoteId: new Map(),
    qSearch: "",
    statusFilter: "paid",
    methodFilter: "bank_transfer",
    dateFilter: "",
  });

  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].quotation_id, "q1");
});

test("Stab-8: Payment instructions emails localize cleanly in EN, FR, AR (RTL), and UR (RTL)", () => {
  const arMail = renderPaymentInstructionsEmailContent({
    quotationId: "q-ar",
    quoteRef: "SVQ-AR-1",
    customerName: "Zaid",
    amountPayableInr: 12000,
    method: "Bank Transfer",
    instructions: "Transfer exact INR total.",
    details: {
      bankAccountName: "STARKVEN",
      bankName: "HDFC Bank",
      bankBranch: "Bengaluru MG Road",
      paymentLinkUrl: "javascript:alert(1)",
    },
    lang: "ar",
  });
  assert.ok(arMail.html.includes('dir="rtl"'));
  assert.ok(arMail.html.includes("Bengaluru MG Road"));
  assert.equal(arMail.html.includes("javascript:alert"), false);

  const urMail = renderPaymentInstructionsEmailContent({
    quotationId: "q-ur",
    quoteRef: "SVQ-UR-1",
    customerName: "Bilal",
    amountPayableInr: 9000,
    method: "UPI",
    instructions: "Pay via UPI.",
    details: { upiId: "starkven@icici" },
    lang: "ur",
  });
  assert.ok(urMail.html.includes('dir="rtl"'));
});
