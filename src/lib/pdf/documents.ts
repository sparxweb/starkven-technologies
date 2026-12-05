import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { SITE_CONFIG, STARKVEN_CONTACT_EMAIL } from "@/config/site";

export interface PdfLineItem {
  name: string;
  description?: string;
  billingType: string;
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
}

export interface QuotationPdfInput {
  quoteRef: string;
  issuedAt: string;
  statusLabel: string;
  paymentStatusLabel: string;
  customerName: string;
  customerEmail: string;
  businessName?: string;
  phone?: string;
  websiteUrl?: string;
  notes?: string;
  packageName: string;
  packageSetupInr: number;
  packageMonthlyInr: number;
  addonsOneTimeInr: number;
  addonsMonthlyInr: number;
  firstPaymentTotalInr: number;
  recurringMonthlyTotalInr: number;
  adBudgetInr: number;
  domainFeeInr?: number;
  hostingMonthlyInr?: number;
  items: PdfLineItem[];
  paymentInstructions?: {
    method?: string;
    instructions?: string;
    amountPayableInr?: number;
    deadline?: string | null;
  } | null;
}

export interface InvoiceReceiptPdfInput {
  billingId: string;
  quoteRef: string;
  issuedAt: string;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string;
  customerName: string;
  customerEmail: string;
  businessName?: string;
  phone?: string;
  packageName: string;
  amountReceivedInr: number;
  oneTimeTotalInr: number;
  recurringMonthlyInr: number;
  taxInr: number;
  items: PdfLineItem[];
}

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN = 44;
const CONTENT_WIDTH = A4_WIDTH - MARGIN * 2;

const COLOR_DARK = rgb(0.067, 0.063, 0.094);
const COLOR_MUTED = rgb(0.29, 0.286, 0.345);
const COLOR_ACCENT = rgb(0.427, 0.157, 0.851);
const COLOR_BORDER = rgb(0.88, 0.87, 0.93);
const COLOR_BG_SOFT = rgb(0.975, 0.972, 0.995);
const COLOR_PAID = rgb(0.06, 0.45, 0.25);
const COLOR_UNPAID = rgb(0.65, 0.35, 0.02);

/** WinAnsi-safe ASCII currency formatting (pdf-lib standard fonts do not encode U+20B9). */
function fmtRs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString("en-IN")}`;
}

function safeAscii(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/₹/g, "Rs. ")
    .replace(/×/g, "x")
    .replace(/[—–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\n]/g, " ")
    .trim();
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const cleaned = safeAscii(text);
  if (!cleaned) return [];
  const paragraphs = cleaned.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(next, size) <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function formatBillingLabel(billingType: string): string {
  switch (billingType) {
    case "monthly":
      return "Monthly";
    case "one_time":
      return "One-time";
    case "per_item":
      return "Per item";
    case "custom_quote":
      return "Custom quote";
    default:
      return billingType;
  }
}

class PdfWriter {
  doc: PDFDocument;
  fontRegular: PDFFont;
  fontBold: PDFFont;
  pages: PDFPage[] = [];
  page!: PDFPage;
  y = A4_HEIGHT - MARGIN;

  constructor(doc: PDFDocument, fontRegular: PDFFont, fontBold: PDFFont) {
    this.doc = doc;
    this.fontRegular = fontRegular;
    this.fontBold = fontBold;
    this.addPage();
  }

  addPage() {
    this.page = this.doc.addPage([A4_WIDTH, A4_HEIGHT]);
    this.pages.push(this.page);
    this.y = A4_HEIGHT - MARGIN;
  }

  ensureSpace(neededHeight: number, onNewPage?: () => void) {
    if (this.y - neededHeight < MARGIN + 34) {
      this.addPage();
      if (onNewPage) onNewPage();
    }
  }

  drawHeader(title: string, badgeText: string, isPaid: boolean) {
    this.page.drawRectangle({
      x: MARGIN,
      y: this.y - 52,
      width: CONTENT_WIDTH,
      height: 56,
      color: COLOR_DARK,
    });

    this.page.drawText("STARKVEN TECHNOLOGIES", {
      x: MARGIN + 16,
      y: this.y - 20,
      size: 14,
      font: this.fontBold,
      color: rgb(1, 1, 1),
    });

    this.page.drawText(`${SITE_CONFIG.tagline} | ${STARKVEN_CONTACT_EMAIL}`, {
      x: MARGIN + 16,
      y: this.y - 36,
      size: 8.5,
      font: this.fontRegular,
      color: rgb(0.8, 0.76, 0.95),
    });

    const titleWidth = this.fontBold.widthOfTextAtSize(title, 12);
    this.page.drawText(title, {
      x: MARGIN + CONTENT_WIDTH - titleWidth - 16,
      y: this.y - 20,
      size: 12,
      font: this.fontBold,
      color: rgb(1, 1, 1),
    });

    const badgeWidth = this.fontBold.widthOfTextAtSize(badgeText, 8.5) + 16;
    const badgeX = MARGIN + CONTENT_WIDTH - badgeWidth - 16;
    this.page.drawRectangle({
      x: badgeX,
      y: this.y - 41,
      width: badgeWidth,
      height: 16,
      color: isPaid ? COLOR_PAID : COLOR_UNPAID,
    });
    this.page.drawText(badgeText, {
      x: badgeX + 8,
      y: this.y - 36,
      size: 8.5,
      font: this.fontBold,
      color: rgb(1, 1, 1),
    });

    this.y -= 72;
  }

  drawTableHeader() {
    this.page.drawRectangle({
      x: MARGIN,
      y: this.y - 20,
      width: CONTENT_WIDTH,
      height: 22,
      color: COLOR_BG_SOFT,
      borderColor: COLOR_BORDER,
      borderWidth: 0.75,
    });

    this.page.drawText("SERVICE / ADD-ON", {
      x: MARGIN + 10,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText("BILLING", {
      x: MARGIN + 265,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText("QTY", {
      x: MARGIN + 345,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText("UNIT", {
      x: MARGIN + 390,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText("TOTAL", {
      x: MARGIN + 462,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });

    this.y -= 24;
  }

  drawTableRow(item: PdfLineItem) {
    const nameLines = wrapText(item.name, this.fontBold, 9.5, 240);
    const descLines = item.description
      ? wrapText(item.description, this.fontRegular, 8, 240).slice(0, 2)
      : [];
    const rowHeight = Math.max(24, nameLines.length * 12 + descLines.length * 10 + 10);

    this.ensureSpace(rowHeight + 8, () => this.drawTableHeader());

    let textY = this.y - 12;
    for (const line of nameLines) {
      this.page.drawText(line, {
        x: MARGIN + 10,
        y: textY,
        size: 9.5,
        font: this.fontBold,
        color: COLOR_DARK,
      });
      textY -= 12;
    }
    for (const line of descLines) {
      this.page.drawText(line, {
        x: MARGIN + 10,
        y: textY,
        size: 8,
        font: this.fontRegular,
        color: COLOR_MUTED,
      });
      textY -= 10;
    }

    const rowMidY = this.y - 13;
    const isCustom = item.billingType === "custom_quote";
    const unitText = isCustom
      ? "As quoted"
      : `${fmtRs(item.unitPriceInr)}${item.billingType === "monthly" ? "/mo" : ""}`;
    const totalText = isCustom
      ? "As quoted"
      : `${fmtRs(item.lineTotalInr)}${item.billingType === "monthly" ? "/mo" : ""}`;

    this.page.drawText(formatBillingLabel(item.billingType), {
      x: MARGIN + 265,
      y: rowMidY,
      size: 8.5,
      font: this.fontRegular,
      color: COLOR_MUTED,
    });
    this.page.drawText(String(item.quantity), {
      x: MARGIN + 350,
      y: rowMidY,
      size: 9,
      font: this.fontRegular,
      color: COLOR_DARK,
    });
    this.page.drawText(unitText, {
      x: MARGIN + 388,
      y: rowMidY,
      size: 8.5,
      font: this.fontRegular,
      color: COLOR_DARK,
    });
    this.page.drawText(totalText, {
      x: MARGIN + 460,
      y: rowMidY,
      size: 9,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });

    this.y -= rowHeight;
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: MARGIN + CONTENT_WIDTH, y: this.y },
      thickness: 0.5,
      color: COLOR_BORDER,
    });
  }

  finalizeFooters(docLabel: string) {
    const totalPages = this.pages.length;
    this.pages.forEach((p, idx) => {
      p.drawLine({
        start: { x: MARGIN, y: MARGIN - 8 },
        end: { x: MARGIN + CONTENT_WIDTH, y: MARGIN - 8 },
        thickness: 0.5,
        color: COLOR_BORDER,
      });
      p.drawText(`${docLabel} | ${STARKVEN_CONTACT_EMAIL}`, {
        x: MARGIN,
        y: MARGIN - 20,
        size: 8,
        font: this.fontRegular,
        color: COLOR_MUTED,
      });
      const pageLabel = `Page ${idx + 1} of ${totalPages}`;
      const w = this.fontRegular.widthOfTextAtSize(pageLabel, 8);
      p.drawText(pageLabel, {
        x: MARGIN + CONTENT_WIDTH - w,
        y: MARGIN - 20,
        size: 8,
        font: this.fontRegular,
        color: COLOR_MUTED,
      });
    });
  }
}

export async function buildQuotationPdfBuffer(
  input: QuotationPdfInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const w = new PdfWriter(doc, fontRegular, fontBold);

  const badge = `STATUS: ${safeAscii(input.paymentStatusLabel.toUpperCase())}`;
  w.drawHeader("QUOTATION", badge, false);

  // Metadata + Client block
  const colRightX = MARGIN + 270;
  w.page.drawText("PREPARED FOR", {
    x: MARGIN,
    y: w.y,
    size: 8,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.page.drawText("QUOTATION DETAILS", {
    x: colRightX,
    y: w.y,
    size: 8,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.y -= 14;

  const leftLines = [
    safeAscii(input.customerName || "Customer"),
    safeAscii(input.customerEmail),
    input.businessName ? `Business: ${safeAscii(input.businessName)}` : "",
    input.phone ? `Phone/WhatsApp: ${safeAscii(input.phone)}` : "",
    input.websiteUrl ? `Website: ${safeAscii(input.websiteUrl)}` : "",
  ].filter(Boolean);

  const dateText = new Date(input.issuedAt).toLocaleDateString("en-IN", {
    dateStyle: "medium",
  });
  const rightLines = [
    `Reference: ${safeAscii(input.quoteRef)}`,
    `Issue Date: ${dateText}`,
    `Package: ${safeAscii(input.packageName)}`,
    `Payment Status: ${safeAscii(input.paymentStatusLabel)}`,
  ];

  const blockRows = Math.max(leftLines.length, rightLines.length);
  for (let i = 0; i < blockRows; i++) {
    if (leftLines[i]) {
      w.page.drawText(leftLines[i], {
        x: MARGIN,
        y: w.y,
        size: 9.5,
        font: i === 0 ? fontBold : fontRegular,
        color: COLOR_DARK,
      });
    }
    if (rightLines[i]) {
      w.page.drawText(rightLines[i], {
        x: colRightX,
        y: w.y,
        size: 9.5,
        font: i === 0 ? fontBold : fontRegular,
        color: COLOR_DARK,
      });
    }
    w.y -= 13;
  }

  w.y -= 10;

  // Build itemized rows including package setup & month 1
  const tableRows: PdfLineItem[] = [];
  if (input.packageSetupInr > 0) {
    tableRows.push({
      name: `${input.packageName} - Setup Charge`,
      description: "One-time website development, SEO setup & onboarding",
      billingType: "one_time",
      quantity: 1,
      unitPriceInr: input.packageSetupInr,
      lineTotalInr: input.packageSetupInr,
    });
  }
  if (input.packageMonthlyInr > 0) {
    tableRows.push({
      name: `${input.packageName} - Monthly Service Charge`,
      description: "12 IG posts, 5 Reels/Shorts, 12 X posts monthly",
      billingType: "monthly",
      quantity: 1,
      unitPriceInr: input.packageMonthlyInr,
      lineTotalInr: input.packageMonthlyInr,
    });
  }
  for (const item of input.items) {
    tableRows.push(item);
  }

  w.drawTableHeader();
  for (const row of tableRows) {
    w.drawTableRow(row);
  }

  w.y -= 14;
  w.ensureSpace(140);

  // Totals Box
  w.page.drawRectangle({
    x: MARGIN,
    y: w.y - 102,
    width: CONTENT_WIDTH,
    height: 106,
    color: COLOR_BG_SOFT,
    borderColor: COLOR_BORDER,
    borderWidth: 0.75,
  });

  const summaryPairs: Array<[string, string, boolean]> = [
    ["One-Time Setup + One-Time Add-Ons", fmtRs(input.packageSetupInr + input.addonsOneTimeInr), false],
    ["Ongoing Monthly Service + Monthly Add-Ons", `${fmtRs(input.recurringMonthlyTotalInr)}/mo`, false],
    ["FIRST PAYMENT DUE (STARKVEN)", fmtRs(input.firstPaymentTotalInr), true],
    ["FUTURE RECURRING MONTHLY", `${fmtRs(input.recurringMonthlyTotalInr)}/mo`, true],
    ["Client Ad Budget (Separate, paid directly to Meta)", `${fmtRs(input.adBudgetInr)}/mo`, false],
  ];

  let sy = w.y - 16;
  for (const [label, val, bold] of summaryPairs) {
    w.page.drawText(label, {
      x: MARGIN + 14,
      y: sy,
      size: bold ? 10 : 9,
      font: bold ? fontBold : fontRegular,
      color: COLOR_DARK,
    });
    const vw = (bold ? fontBold : fontRegular).widthOfTextAtSize(val, bold ? 10 : 9);
    w.page.drawText(val, {
      x: MARGIN + CONTENT_WIDTH - vw - 14,
      y: sy,
      size: bold ? 10 : 9,
      font: bold ? fontBold : fontRegular,
      color: bold ? COLOR_ACCENT : COLOR_DARK,
    });
    sy -= 18;
  }

  w.y -= 118;

  if (input.notes) {
    const noteLines = wrapText(`Project Notes: ${input.notes}`, fontRegular, 8.5, CONTENT_WIDTH);
    w.ensureSpace(noteLines.length * 12 + 12);
    for (const line of noteLines) {
      w.page.drawText(line, { x: MARGIN, y: w.y, size: 8.5, font: fontRegular, color: COLOR_MUTED });
      w.y -= 12;
    }
    w.y -= 6;
  }

  if (input.paymentInstructions?.instructions) {
    const instrLines = wrapText(
      `Payment Instructions (${input.paymentInstructions.method || "Manual Payment"}): ${input.paymentInstructions.instructions}`,
      fontRegular,
      8.5,
      CONTENT_WIDTH
    );
    w.ensureSpace(instrLines.length * 12 + 18);
    for (const line of instrLines) {
      w.page.drawText(line, { x: MARGIN, y: w.y, size: 8.5, font: fontRegular, color: COLOR_DARK });
      w.y -= 12;
    }
  } else {
    w.ensureSpace(36);
    w.page.drawText(
      "Notice: This is an UNPAID quotation, not a payment receipt. STARKVEN will send payment instructions separately.",
      { x: MARGIN, y: w.y, size: 8.5, font: fontBold, color: COLOR_UNPAID }
    );
    w.y -= 14;
  }

  w.page.drawText(
    "Taxes: Handled according to applicable tax requirements. Client retains full ownership of domain & Meta ad accounts.",
    { x: MARGIN, y: w.y, size: 8, font: fontRegular, color: COLOR_MUTED }
  );

  w.finalizeFooters(`STARKVEN Quotation ${safeAscii(input.quoteRef)}`);
  return doc.save();
}

export async function buildInvoiceReceiptPdfBuffer(
  input: InvoiceReceiptPdfInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const w = new PdfWriter(doc, fontRegular, fontBold);

  w.drawHeader("PAYMENT RECEIPT", "STATUS: PAID", true);

  const colRightX = MARGIN + 270;
  w.page.drawText("RECEIVED FROM", {
    x: MARGIN,
    y: w.y,
    size: 8,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.page.drawText("RECEIPT DETAILS", {
    x: colRightX,
    y: w.y,
    size: 8,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.y -= 14;

  const leftLines = [
    safeAscii(input.customerName || "Customer"),
    safeAscii(input.customerEmail),
    input.businessName ? `Business: ${safeAscii(input.businessName)}` : "",
    input.phone ? `Phone/WhatsApp: ${safeAscii(input.phone)}` : "",
  ].filter(Boolean);

  const rightLines = [
    `Billing ID: ${safeAscii(input.billingId)}`,
    `Quotation Ref: ${safeAscii(input.quoteRef)}`,
    `Payment Date: ${safeAscii(input.paymentDate)}`,
    `Method: ${safeAscii(input.paymentMethod || "Manual Transfer")}`,
    input.paymentReference ? `Reference: ${safeAscii(input.paymentReference)}` : "",
  ].filter(Boolean);

  const blockRows = Math.max(leftLines.length, rightLines.length);
  for (let i = 0; i < blockRows; i++) {
    if (leftLines[i]) {
      w.page.drawText(leftLines[i], {
        x: MARGIN,
        y: w.y,
        size: 9.5,
        font: i === 0 ? fontBold : fontRegular,
        color: COLOR_DARK,
      });
    }
    if (rightLines[i]) {
      w.page.drawText(rightLines[i], {
        x: colRightX,
        y: w.y,
        size: 9.5,
        font: i === 0 ? fontBold : fontRegular,
        color: COLOR_DARK,
      });
    }
    w.y -= 13;
  }

  w.y -= 10;
  w.drawTableHeader();
  for (const row of input.items) {
    w.drawTableRow(row);
  }

  w.y -= 14;
  w.ensureSpace(100);

  w.page.drawRectangle({
    x: MARGIN,
    y: w.y - 72,
    width: CONTENT_WIDTH,
    height: 76,
    color: COLOR_BG_SOFT,
    borderColor: COLOR_BORDER,
    borderWidth: 0.75,
  });

  const pairs: Array<[string, string, boolean]> = [
    ["VERIFIED AMOUNT RECEIVED", fmtRs(input.amountReceivedInr), true],
    ["Future Recurring Monthly Service Charge (billed separately)", `${fmtRs(input.recurringMonthlyInr)}/mo`, false],
    ["Payment Status", "PAID (Manually Verified by STARKVEN)", true],
  ];

  let sy = w.y - 18;
  for (const [label, val, bold] of pairs) {
    w.page.drawText(label, {
      x: MARGIN + 14,
      y: sy,
      size: bold ? 10 : 9,
      font: bold ? fontBold : fontRegular,
      color: COLOR_DARK,
    });
    const vw = (bold ? fontBold : fontRegular).widthOfTextAtSize(val, bold ? 10 : 9);
    w.page.drawText(val, {
      x: MARGIN + CONTENT_WIDTH - vw - 14,
      y: sy,
      size: bold ? 10 : 9,
      font: bold ? fontBold : fontRegular,
      color: bold ? COLOR_PAID : COLOR_DARK,
    });
    sy -= 20;
  }

  w.y -= 88;
  w.page.drawText(
    "This receipt confirms the verified amount received above. Future monthly retainers are billed separately and not automatically charged.",
    { x: MARGIN, y: w.y, size: 8, font: fontRegular, color: COLOR_MUTED }
  );

  w.finalizeFooters(`STARKVEN Receipt ${safeAscii(input.billingId)} (${safeAscii(input.quoteRef)})`);
  return doc.save();
}
