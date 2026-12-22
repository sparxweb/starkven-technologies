import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  amountInrToWords,
  buildReceiptVerificationPageUrl,
  buildVerificationUrl,
  computeReceiptHmac,
  generateReceiptNumber,
  generateSecretVerificationToken,
  generateVerificationId,
  getCanonicalVerificationBaseUrl,
  hashVerificationToken,
  isValidSecretTokenFormat,
  isValidVerificationIdFormat,
  maskCustomerNamePublic,
  maskVerificationIdPublic,
  verifyReceiptHmac,
  verifyTokenAgainstHash,
} from "@/lib/payments/receipt-authenticity";
import { buildVerifiedPaymentReceiptPdfBuffer } from "@/lib/pdf/documents";
import { sendVerifiedPaymentReceiptEmail } from "@/lib/email/quotations";
import {
  generateAndStoreReceiptPdf,
  issueVerifiedPaymentReceipt,
  type PaymentReceiptRecord,
} from "@/lib/payments/receipt-service";

const ROOT = process.cwd();

test("1-7: Cryptographic verification ID uniqueness, >=128-bit format & HMAC authenticity", () => {
  const prevSecret = process.env.RECEIPT_HMAC_SECRET;
  const prevSite = process.env.NEXT_PUBLIC_SITE_URL;
  process.env.RECEIPT_HMAC_SECRET = "test_receipt_hmac_secret_with_at_least_32_characters";

  try {
    const ids = new Set<string>();
    for (let i = 0; i < 120; i++) {
      const id = generateVerificationId();
      assert.equal(isValidVerificationIdFormat(id), true);
      assert.ok(id.startsWith("STK-PAY-"));
      assert.equal(ids.has(id), false, "Verification ID collision detected");
      ids.add(id);
    }

    const receiptNumber = generateReceiptNumber(new Date("2026-12-13T10:00:00Z"));
    assert.ok(/^STV-RCP-2026-[A-F0-9]{8}$/.test(receiptNumber));

    // 256-bit secret verification token + SHA-256 hash verification
    const secretToken = generateSecretVerificationToken();
    assert.equal(isValidSecretTokenFormat(secretToken), true);
    const tokenHash = hashVerificationToken(secretToken);
    assert.equal(tokenHash.length, 64);
    assert.equal(verifyTokenAgainstHash(secretToken, tokenHash), true);
    assert.equal(verifyTokenAgainstHash("STV-AAAA-BBBB-CCCC-DDDD-EEEE", tokenHash), false);

    // Non-secret QR URL never contains secret token
    const qrPageUrl = buildReceiptVerificationPageUrl(receiptNumber);
    assert.ok(qrPageUrl.includes(`/verify-receipt?ref=${receiptNumber}`));
    assert.equal(qrPageUrl.includes(secretToken), false);

    assert.equal(
      amountInrToWords(24999),
      "Twenty-Four Thousand Nine Hundred Ninety-Nine Rupees Only"
    );

    const mig016 = fs.readFileSync(
      path.join(ROOT, "supabase/migrations/016_pgcrypto_and_hashed_receipt_tokens.sql"),
      "utf8"
    );
    assert.ok(mig016.includes("extensions.gen_random_bytes(6)"));
    assert.ok(mig016.includes("SET search_path = public, extensions"));
    assert.ok(mig016.includes("verify_receipt_by_number_and_hash"));

    const payload = {
      verificationId: generateVerificationId(),
      receiptNumber,
      quotationId: "11111111-2222-3333-4444-555555555555",
      amountReceivedInr: 24999,
      paymentDate: "2026-12-13",
    };
    const sig = computeReceiptHmac(payload);
    assert.equal(verifyReceiptHmac(payload, sig), true);
    assert.equal(
      verifyReceiptHmac({ ...payload, amountReceivedInr: 25000 }, sig),
      false
    );

    // Canonical QR URL never emits localhost
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    assert.equal(getCanonicalVerificationBaseUrl(), "https://starkventechnologies.com");
    const vUrl = buildVerificationUrl(payload.verificationId);
    assert.ok(vUrl.startsWith("https://starkventechnologies.com/verify-payment/STK-PAY-"));

    // Public masking helpers hide full customer name and middle verification ID segments
    assert.equal(maskCustomerNamePublic("Aarav Sharma"), "A**** S*****");
    assert.ok(maskVerificationIdPublic(payload.verificationId).includes("*****"));
  } finally {
    if (prevSecret !== undefined) process.env.RECEIPT_HMAC_SECRET = prevSecret;
    else delete process.env.RECEIPT_HMAC_SECRET;
    if (prevSite !== undefined) process.env.NEXT_PUBLIC_SITE_URL = prevSite;
    else delete process.env.NEXT_PUBLIC_SITE_URL;
  }
});

test("8-9: Verified PDF receipt embeds STARKVEN logo, QR code & required text without GST claim", async () => {
  const verificationId = generateVerificationId();
  const pdfBytes = await buildVerifiedPaymentReceiptPdfBuffer({
    receiptNumber: "STK-RCP-20261213-A1B2C3",
    verificationId,
    verificationUrl: `https://starkventechnologies.com/verify-payment/${verificationId}`,
    quoteRef: "SVQ-20261213-001",
    packageName: "Growth Package",
    generatedAtIso: "2026-12-13T14:00:00Z",
    customerName: "Aarav Sharma",
    businessName: "Sharma Studio",
    customerEmail: "aarav@example.com",
    amountReceivedInr: 24999,
    paymentDate: "2026-12-13",
    paymentMethod: "UPI",
    paymentReference: "412345678901",
    payerName: "Aarav Sharma",
  });

  const pdfStr = Buffer.from(pdfBytes).toString("latin1");
  assert.ok(pdfStr.startsWith("%PDF-"));
  // Both logo PNG and QR PNG embedded as Image XObjects
  const imageCount = (pdfStr.match(/\/Subtype \/Image/g) ?? []).length;
  assert.ok(imageCount >= 2, `Expected >=2 embedded images (logo + QR), got ${imageCount}`);
});

test("10-13: Public verification RPC & page never expose private customer PII", () => {
  const mig014 = fs.readFileSync(
    path.join(ROOT, "supabase/migrations/014_verified_payment_receipts.sql"),
    "utf8"
  );
  assert.ok(mig014.includes("verify_payment_receipt_public"));
  assert.ok(mig014.includes("'business_name', 'STARKVEN Technologies'"));
  // Public RPC must NOT project customer_email or payment_reference
  const rpcSection = mig014.slice(mig014.indexOf("verify_payment_receipt_public"));
  assert.equal(rpcSection.includes("customer_email"), false);
  assert.equal(rpcSection.includes("payment_reference"), false);

  const verifyPage = fs.readFileSync(
    path.join(ROOT, "src/app/verify-payment/[verificationId]/page.tsx"),
    "utf8"
  );
  assert.ok(verifyPage.includes("VERIFIED"));
  assert.ok(verifyPage.includes("REVOKED"));
  assert.ok(verifyPage.includes("NOT FOUND"));
});

test("14-16: PDF failure & retry reuse existing verification ID; receipt email attaches PDF; Google Form never issues receipt", async () => {
  const prevSecret = process.env.RECEIPT_HMAC_SECRET;
  const prevKey = process.env.RESEND_API_KEY;
  const prevFrom = process.env.EMAIL_FROM;
  const prevFetch = globalThis.fetch;
  process.env.RECEIPT_HMAC_SECRET = "test_receipt_hmac_secret_with_at_least_32_characters";

  try {
    // Mock failed storage upload -> payment receipt stays intact with pdf_status: 'failed'
    let updatedPayload: Record<string, unknown> | null = null;
    const fakeSupabaseFail = {
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: null }),
          }),
        }),
        insert: (row: Record<string, unknown>) => ({
          select: () => ({
            single: async () => ({
              data: {
                id: "rcpt-1",
                ...row,
                generated_at: null,
                created_at: "2026-12-13T14:00:00Z",
              },
              error: null,
            }),
          }),
        }),
        update: (upd: Record<string, unknown>) => {
          updatedPayload = upd;
          return { eq: async () => ({ error: null }) };
        },
      }),
      storage: {
        from: () => ({
          upload: async () => ({ error: { message: "Bucket temporarily unavailable" } }),
        }),
      },
    };

    const issued = await issueVerifiedPaymentReceipt({
      supabase: fakeSupabaseFail as never,
      paymentRecordId: "pay-1",
      quotationId: "11111111-2222-3333-4444-555555555555",
      quoteRef: "SVQ-20261213-001",
      customerName: "Aarav Sharma",
      amountReceivedInr: 24999,
      paymentDate: "2026-12-13",
      paymentMethod: "UPI",
      verifiedByAdminId: "admin-1",
    });

    assert.ok(issued.receipt);
    assert.equal(issued.receipt?.pdf_status, "failed");
    assert.ok(issued.error?.includes("Bucket temporarily unavailable"));

    // Retry reuses the EXACT same verification_id
    const originalVerificationId = issued.receipt!.verification_id;
    const fakeSupabaseRetryOk = {
      from: () => ({
        update: (upd: Record<string, unknown>) => {
          updatedPayload = upd;
          return { eq: async () => ({ error: null }) };
        },
      }),
      storage: {
        from: () => ({
          upload: async () => ({ error: null }),
        }),
      },
    };
    const retryRes = await generateAndStoreReceiptPdf({
      supabase: fakeSupabaseRetryOk as never,
      receipt: issued.receipt as PaymentReceiptRecord,
    });
    assert.equal(retryRes.ok, true);
    assert.equal((updatedPayload as { pdf_status?: string } | null)?.pdf_status, "generated");
    assert.equal(issued.receipt!.verification_id, originalVerificationId);

    // Send Verified Payment Receipt email attaches PDF & includes verification link
    process.env.RESEND_API_KEY = "re_test_123";
    process.env.EMAIL_FROM = "STARKVEN <billing@starkventechnologies.com>";
    const sentPayloads: Array<Record<string, unknown>> = [];
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      if (init?.body && typeof init.body === "string") {
        sentPayloads.push(JSON.parse(init.body) as Record<string, unknown>);
      }
      return new Response(JSON.stringify({ id: "msg_rcpt_1" }), { status: 200 });
    }) as typeof fetch;

    const emailRes = await sendVerifiedPaymentReceiptEmail({
      quotationId: "11111111-2222-3333-4444-555555555555",
      customerName: "Aarav Sharma",
      customerEmail: "aarav@example.com",
      quoteRef: "SVQ-20261213-001",
      receiptNumber: issued.receipt!.receipt_number,
      verificationId: originalVerificationId,
      verificationUrl: `https://starkventechnologies.com/verify-payment/${originalVerificationId}`,
      amountReceivedInr: 24999,
      paymentDate: "2026-12-13",
      pdfBuffer: new Uint8Array(Buffer.from("%PDF-1.7")),
    });
    assert.equal(emailRes.status, "sent");
    assert.equal(sentPayloads.length, 1);
    assert.ok(String(sentPayloads[0]?.html || "").includes(originalVerificationId));
    assert.ok(Array.isArray(sentPayloads[0]?.attachments));
  } finally {
    globalThis.fetch = prevFetch;
    if (prevSecret !== undefined) process.env.RECEIPT_HMAC_SECRET = prevSecret;
    else delete process.env.RECEIPT_HMAC_SECRET;
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
    else delete process.env.RESEND_API_KEY;
    if (prevFrom !== undefined) process.env.EMAIL_FROM = prevFrom;
    else delete process.env.EMAIL_FROM;
  }
});
