import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  buildInvoiceReceiptPdfBuffer,
  buildQuotationPdfBuffer,
} from "../src/lib/pdf/documents";

test("buildQuotationPdfBuffer generates a valid multi-page A4 PDF without WinAnsi errors", async () => {
  const manyItems = Array.from({ length: 24 }, (_, idx) => ({
    name: `Additional Instagram Post Batch #${idx + 1}`,
    description: "Custom social post ₹250 — includes caption & publishing",
    billingType: "per_item",
    quantity: 2,
    unitPriceInr: 250,
    lineTotalInr: 500,
  }));

  const bytes = await buildQuotationPdfBuffer({
    quoteRef: "SVQ-20261205-728EDB",
    issuedAt: "2026-12-05T10:00:00Z",
    statusLabel: "pending_payment",
    paymentStatusLabel: "UNPAID",
    customerName: "Ananya Rao",
    customerEmail: "ananya@gmail.com",
    businessName: "Rao Academy",
    phone: "+91 98765 43210",
    notes: "Please review ₹ pricing — test multi-page quotation.",
    packageName: "STARKVEN Launch",
    packageSetupInr: 2999,
    packageMonthlyInr: 6999,
    addonsOneTimeInr: 12000,
    addonsMonthlyInr: 0,
    firstPaymentTotalInr: 21998,
    recurringMonthlyTotalInr: 6999,
    adBudgetInr: 5000,
    items: manyItems,
  });

  const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
  assert.equal(header, "%PDF-");

  const loaded = await PDFDocument.load(bytes);
  assert.ok(loaded.getPageCount() >= 2);
});

test("buildInvoiceReceiptPdfBuffer generates a valid PAID receipt PDF with 6-char billing ID", async () => {
  const bytes = await buildInvoiceReceiptPdfBuffer({
    billingId: "SV7K2P",
    quoteRef: "SVQ-20261205-728EDB",
    issuedAt: "2026-12-05T12:00:00Z",
    paymentDate: "2026-12-05",
    paymentMethod: "UPI",
    paymentReference: "UTR123456789",
    customerName: "Ananya Rao",
    customerEmail: "ananya@gmail.com",
    businessName: "Rao Academy",
    packageName: "STARKVEN Launch",
    amountReceivedInr: 10748,
    oneTimeTotalInr: 3749,
    recurringMonthlyInr: 6999,
    taxInr: 0,
    items: [
      {
        name: "STARKVEN Launch - Setup Fee",
        billingType: "one_time",
        quantity: 1,
        unitPriceInr: 2999,
        lineTotalInr: 2999,
      },
      {
        name: "STARKVEN Launch - Month 1 Retainer",
        billingType: "monthly",
        quantity: 1,
        unitPriceInr: 6999,
        lineTotalInr: 6999,
      },
      {
        name: "Additional Instagram Post",
        billingType: "per_item",
        quantity: 3,
        unitPriceInr: 250,
        lineTotalInr: 750,
      },
    ],
  });

  const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
  assert.equal(header, "%PDF-");

  const loaded = await PDFDocument.load(bytes);
  assert.equal(loaded.getPageCount(), 1);
});
