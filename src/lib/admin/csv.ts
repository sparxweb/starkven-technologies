import { maskPaymentReference } from "@/lib/payments/state-machine";

export interface PaymentCsvRowInput {
  paymentReference: string;
  billingId: string;
  quotationRef: string;
  customerName: string;
  customerEmail: string;
  amountInr: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentDate: string;
}

const FORMULA_INJECTION_REGEX = /^[=+\-@\t\r]/;

export function escapeCsvCell(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return "";
  let str = String(raw).replace(/\r\n|\r|\n/g, " ");
  if (FORMULA_INJECTION_REGEX.test(str)) {
    str = `'${str}`;
  }
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function getSafePaymentsCsvFilename(date = new Date()): string {
  const isoDay = date.toISOString().slice(0, 10).replace(/[^0-9-]/g, "");
  return `starkven-payments-${isoDay}.csv`;
}

export function buildPaymentsCsv(rows: ReadonlyArray<PaymentCsvRowInput>): string {
  const headers = [
    "Payment Reference",
    "Billing ID",
    "Quotation Ref",
    "Customer Name",
    "Customer Email",
    "Amount",
    "Currency",
    "Payment Method",
    "Payment Status",
    "Payment Date",
  ];

  const lines = [headers.map((h) => escapeCsvCell(h)).join(",")];

  for (const row of rows) {
    lines.push(
      [
        maskPaymentReference(row.paymentReference) || "",
        row.billingId || "",
        row.quotationRef || "",
        row.customerName || "",
        row.customerEmail || "",
        Math.round(Number(row.amountInr) || 0),
        row.currency || "INR",
        row.paymentMethod || "",
        row.paymentStatus || "",
        row.paymentDate || "",
      ]
        .map((cell) => escapeCsvCell(cell))
        .join(",")
    );
  }

  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
