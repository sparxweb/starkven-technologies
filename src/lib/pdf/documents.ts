import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import {
  amountInrToWords,
  buildReceiptVerificationPageUrl,
  getCanonicalVerificationBaseUrl,
} from "@/lib/payments/receipt-authenticity";
import { SITE_CONFIG, STARKVEN_CONTACT_EMAIL } from "@/config/site";
import type { SupportedLanguage } from "@/config/locale";
import { maskPaymentReference } from "@/lib/payments/state-machine";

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
  lang?: SupportedLanguage;
  paymentInstructions?: {
    method?: string;
    instructions?: string;
    amountPayableInr?: number;
    deadline?: string | null;
    version?: number;
    details?: {
      upiId?: string | null;
      upiPayeeName?: string | null;
      bankAccountName?: string | null;
      bankAccountNumber?: string | null;
      bankIfscCode?: string | null;
      bankName?: string | null;
      bankBranch?: string | null;
      referenceNote?: string | null;
    } | null;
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
  lang?: SupportedLanguage;
  isPartial?: boolean;
  remainingBalanceInr?: number;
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
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ")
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

function formatBillingLabel(billingType: string, lang: SupportedLanguage = "en"): string {
  const isFr = lang === "fr";
  switch (billingType) {
    case "monthly":
      return isFr ? "Mensuel" : "Monthly";
    case "one_time":
      return isFr ? "Unique" : "One-time";
    case "per_item":
      return isFr ? "Unitaire" : "Per item";
    case "custom_quote":
      return isFr ? "Sur devis" : "Custom quote";
    default:
      return billingType;
  }
}

async function embedBrandLogo(doc: PDFDocument): Promise<PDFImage | null> {
  try {
    const logoPath = path.join(process.cwd(), "public", "brand", "starkven-logo.png");
    if (!fs.existsSync(logoPath)) return null;
    const bytes = fs.readFileSync(logoPath);
    return await doc.embedPng(bytes);
  } catch {
    return null;
  }
}

class PdfWriter {
  doc: PDFDocument;
  fontRegular: PDFFont;
  fontBold: PDFFont;
  lang: SupportedLanguage;
  brandLogo: PDFImage | null;
  pages: PDFPage[] = [];
  page!: PDFPage;
  y = A4_HEIGHT - MARGIN;

  constructor(
    doc: PDFDocument,
    fontRegular: PDFFont,
    fontBold: PDFFont,
    lang: SupportedLanguage = "en",
    brandLogo: PDFImage | null = null
  ) {
    this.doc = doc;
    this.fontRegular = fontRegular;
    this.fontBold = fontBold;
    this.lang = lang;
    this.brandLogo = brandLogo;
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

    if (this.brandLogo) {
      this.page.drawRectangle({
        x: MARGIN + 10,
        y: this.y - 44,
        width: 104,
        height: 40,
        color: rgb(1, 1, 1),
      });
      this.page.drawImage(this.brandLogo, {
        x: MARGIN + 14,
        y: this.y - 40,
        width: 96,
        height: 32,
      });
      this.page.drawText("STARKVEN TECHNOLOGIES", {
        x: MARGIN + 124,
        y: this.y - 20,
        size: 11,
        font: this.fontBold,
        color: rgb(1, 1, 1),
      });
      this.page.drawText(`${SITE_CONFIG.tagline} | ${STARKVEN_CONTACT_EMAIL}`, {
        x: MARGIN + 124,
        y: this.y - 34,
        size: 7.5,
        font: this.fontRegular,
        color: rgb(0.8, 0.76, 0.95),
      });
    } else {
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
    }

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
    const isFr = this.lang === "fr";
    this.page.drawRectangle({
      x: MARGIN,
      y: this.y - 20,
      width: CONTENT_WIDTH,
      height: 22,
      color: COLOR_BG_SOFT,
      borderColor: COLOR_BORDER,
      borderWidth: 0.75,
    });

    this.page.drawText(isFr ? "SERVICE / OPTION" : "SERVICE / ADD-ON", {
      x: MARGIN + 10,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText(isFr ? "TYPE" : "BILLING", {
      x: MARGIN + 265,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText(isFr ? "QTÉ" : "QTY", {
      x: MARGIN + 345,
      y: this.y - 13,
      size: 8,
      font: this.fontBold,
      color: COLOR_ACCENT,
    });
    this.page.drawText(isFr ? "UNITAIRE" : "UNIT", {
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
    const isFr = this.lang === "fr";
    const moLabel = isFr ? "/mois" : "/mo";
    const quotedLabel = isFr ? "Sur devis" : "As quoted";
    const unitText = isCustom
      ? quotedLabel
      : `${fmtRs(item.unitPriceInr)}${item.billingType === "monthly" ? moLabel : ""}`;
    const totalText = isCustom
      ? quotedLabel
      : `${fmtRs(item.lineTotalInr)}${item.billingType === "monthly" ? moLabel : ""}`;

    this.page.drawText(formatBillingLabel(item.billingType, this.lang), {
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
      const pageLabel =
        this.lang === "fr"
          ? `Page ${idx + 1} sur ${totalPages}`
          : `Page ${idx + 1} of ${totalPages}`;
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
  const brandLogo = await embedBrandLogo(doc);
  const w = new PdfWriter(doc, fontRegular, fontBold, input.lang === "fr" ? "fr" : "en", brandLogo);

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
    const pi = input.paymentInstructions;
    const detailLines: string[] = [
      "Payment Request (Google Form + Manual Verification):",
      pi.instructions || "",
      "Payments are subject to manual verification by STARKVEN Technologies before project start.",
    ];
    const instrLines = detailLines.flatMap((block) =>
      wrapText(block, fontRegular, 8.5, CONTENT_WIDTH)
    );
    w.ensureSpace(instrLines.length * 12 + 18);
    for (const line of instrLines) {
      w.page.drawText(line, { x: MARGIN, y: w.y, size: 8.5, font: fontRegular, color: COLOR_DARK });
      w.y -= 12;
    }
  } else {
    w.ensureSpace(36);
    w.page.drawText(
      "Notice: This is an UNPAID quotation, not a payment receipt. STARKVEN will send Google Form payment instructions separately.",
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
  const brandLogo = await embedBrandLogo(doc);
  const w = new PdfWriter(doc, fontRegular, fontBold, input.lang === "fr" ? "fr" : "en", brandLogo);
  const isFr = input.lang === "fr";
  const maskedRef = maskPaymentReference(input.paymentReference);

  w.drawHeader(
    isFr ? "RECU DE PAIEMENT" : "PAYMENT RECEIPT",
    isFr ? "STATUT : PAYE" : "STATUS: PAID",
    true
  );

  const colRightX = MARGIN + 270;
  w.page.drawText(isFr ? "RECU DE" : "RECEIVED FROM", {
    x: MARGIN,
    y: w.y,
    size: 8,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.page.drawText(isFr ? "DETAILS DU RECU" : "RECEIPT DETAILS", {
    x: colRightX,
    y: w.y,
    size: 8,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.y -= 14;

  const leftLines = [
    safeAscii(input.customerName || (isFr ? "Client" : "Customer")),
    safeAscii(input.customerEmail),
    input.businessName ? `${isFr ? "Entreprise" : "Business"}: ${safeAscii(input.businessName)}` : "",
    input.phone ? `${isFr ? "Telephone/WhatsApp" : "Phone/WhatsApp"}: ${safeAscii(input.phone)}` : "",
  ].filter(Boolean);

  const rightLines = [
    `${isFr ? "ID Facturation" : "Billing ID"}: ${safeAscii(input.billingId)}`,
    `${isFr ? "Ref. Devis" : "Quotation Ref"}: ${safeAscii(input.quoteRef)}`,
    `${isFr ? "Date de paiement" : "Payment Date"}: ${safeAscii(input.paymentDate)}`,
    `${isFr ? "Methode" : "Method"}: ${safeAscii(input.paymentMethod || "Manual Transfer")}`,
    maskedRef ? `${isFr ? "Reference (masquee)" : "Reference (masked)"}: ${safeAscii(maskedRef)}` : "",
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
    [
      isFr ? "MONTANT VERIFIE RECU (INR)" : "VERIFIED AMOUNT RECEIVED (INR)",
      fmtRs(input.amountReceivedInr),
      true,
    ],
    [
      isFr
        ? "Mensualite recurrente future (facturee separement)"
        : "Future Recurring Monthly Charge (billed separately)",
      `${fmtRs(input.recurringMonthlyInr)}/mo`,
      false,
    ],
    [
      isFr ? "Statut du paiement" : "Payment Status",
      isFr
        ? "PAYE (Verifie manuellement par STARKVEN)"
        : "PAID (Independently Verified by STARKVEN)",
      true,
    ],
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
    safeAscii(
      isFr
        ? "Ce recu confirme uniquement le montant verifie ci-dessus. Les mensualites futures restent en attente et ne sont pas prelevees automatiquement."
        : "This receipt confirms the verified payment amount above. Future monthly retainers remain separate and are not automatically charged."
    ),
    { x: MARGIN, y: w.y, size: 8, font: fontRegular, color: COLOR_MUTED }
  );

  w.finalizeFooters(`STARKVEN Receipt ${safeAscii(input.billingId)} (${safeAscii(input.quoteRef)})`);
  return doc.save();
}

export interface VerifiedPaymentReceiptPdfInput {
  receiptNumber: string;
  verificationId: string;
  secretVerificationToken?: string | null;
  verificationUrl?: string;
  quoteRef: string;
  packageName?: string | null;
  generatedAtIso: string;
  verifiedAtIso?: string | null;
  customerName: string;
  businessName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  amountReceivedInr: number;
  setupChargeInr?: number;
  monthlyRecurringInr?: number;
  oneTimeAddonsInr?: number;
  previouslyVerifiedInr?: number;
  totalQuotationInr?: number;
  totalVerifiedToDateInr?: number;
  outstandingBalanceInr?: number;
  paymentStatusLabel?: string;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string | null;
  payerName?: string | null;
}

export async function buildVerifiedPaymentReceiptPdfBuffer(
  input: VerifiedPaymentReceiptPdfInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const brandLogo = await embedBrandLogo(doc);
  const w = new PdfWriter(doc, fontRegular, fontBold, "en", brandLogo);

  w.drawHeader("STARKVEN TECHNOLOGIES — PAYMENT RECEIPT", "STATUS: VERIFIED", true);

  const canonicalSite = getCanonicalVerificationBaseUrl();
  const generatedFormatted = new Date(input.generatedAtIso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  // Business + Receipt Metadata
  const colRightX = MARGIN + 265;
  w.page.drawText("ISSUED BY", { x: MARGIN, y: w.y, size: 8, font: fontBold, color: COLOR_ACCENT });
  w.page.drawText("RECEIPT DETAILS", { x: colRightX, y: w.y, size: 8, font: fontBold, color: COLOR_ACCENT });
  w.y -= 13;

  const businessLines = [
    SITE_CONFIG.name,
    safeAscii(SITE_CONFIG.location),
    `Email: ${STARKVEN_CONTACT_EMAIL}`,
    `Website: ${canonicalSite}`,
  ];
  const receiptLines = [
    `Receipt Number: ${safeAscii(input.receiptNumber)}`,
    `Verification ID: ${safeAscii(input.verificationId)}`,
    `Quotation Ref: ${safeAscii(input.quoteRef)}`,
    `Generated: ${safeAscii(generatedFormatted)}`,
    "Verification Status: VERIFIED",
  ];

  const topRows = Math.max(businessLines.length, receiptLines.length);
  for (let i = 0; i < topRows; i++) {
    if (businessLines[i]) {
      w.page.drawText(businessLines[i], {
        x: MARGIN,
        y: w.y,
        size: 8.5,
        font: i === 0 ? fontBold : fontRegular,
        color: COLOR_DARK,
      });
    }
    if (receiptLines[i]) {
      w.page.drawText(receiptLines[i], {
        x: colRightX,
        y: w.y,
        size: 8.5,
        font: i <= 1 ? fontBold : fontRegular,
        color: i === 4 ? COLOR_PAID : COLOR_DARK,
      });
    }
    w.y -= 12;
  }

  w.y -= 12;

  // Customer + Payment Details Box
  w.page.drawRectangle({
    x: MARGIN,
    y: w.y - 118,
    width: CONTENT_WIDTH,
    height: 124,
    color: COLOR_BG_SOFT,
    borderColor: COLOR_BORDER,
    borderWidth: 0.75,
  });

  let boxY = w.y - 14;
  w.page.drawText("CUSTOMER DETAILS", { x: MARGIN + 12, y: boxY, size: 8, font: fontBold, color: COLOR_ACCENT });
  w.page.drawText("PAYMENT DETAILS", { x: colRightX, y: boxY, size: 8, font: fontBold, color: COLOR_ACCENT });
  boxY -= 14;

  const customerLines = [
    `Name: ${safeAscii(input.customerName || "Customer")}`,
    input.businessName ? `Business: ${safeAscii(input.businessName)}` : "",
    input.customerEmail ? `Email: ${safeAscii(input.customerEmail)}` : "",
    input.customerPhone ? `Phone: ${safeAscii(input.customerPhone)}` : "",
    input.packageName ? `Package/Scope: ${safeAscii(input.packageName)}` : "",
  ].filter(Boolean);

  const maskedRef = maskPaymentReference(input.paymentReference);
  const paymentLines = [
    `Current Verified Payment: ${fmtRs(input.amountReceivedInr)}`,
    `In Words: ${safeAscii(amountInrToWords(input.amountReceivedInr))}`,
    `Payment Date: ${safeAscii(input.paymentDate)}`,
    `Method / App: ${safeAscii(input.paymentMethod)}`,
    maskedRef ? `Transaction Ref (masked): ${safeAscii(maskedRef)}` : "",
    input.payerName ? `Payer Name: ${safeAscii(input.payerName)}` : "",
  ].filter(Boolean);

  const midRows = Math.max(customerLines.length, paymentLines.length);
  for (let i = 0; i < midRows; i++) {
    if (customerLines[i]) {
      w.page.drawText(customerLines[i], { x: MARGIN + 12, y: boxY, size: 8.5, font: fontRegular, color: COLOR_DARK });
    }
    if (paymentLines[i]) {
      w.page.drawText(paymentLines[i], {
        x: colRightX,
        y: boxY,
        size: 8.5,
        font: i === 0 ? fontBold : fontRegular,
        color: i === 0 ? COLOR_PAID : COLOR_DARK,
      });
    }
    boxY -= 14;
  }

  w.y -= 130;

  // Financial Summary (Partial & Cumulative Balance Breakdown)
  const totalQuote = Math.max(0, Number(input.totalQuotationInr ?? input.amountReceivedInr));
  const prevVerified = Math.max(0, Number(input.previouslyVerifiedInr ?? 0));
  const totalToDate = Math.max(
    input.amountReceivedInr,
    Number(input.totalVerifiedToDateInr ?? prevVerified + input.amountReceivedInr)
  );
  const outstanding = Math.max(0, Number(input.outstandingBalanceInr ?? Math.max(0, totalQuote - totalToDate)));
  const statusLabel =
    input.paymentStatusLabel || (outstanding > 0 ? "PARTIALLY PAID" : "FULLY PAID");

  w.page.drawRectangle({
    x: MARGIN,
    y: w.y - 102,
    width: CONTENT_WIDTH,
    height: 106,
    color: rgb(1, 1, 1),
    borderColor: COLOR_BORDER,
    borderWidth: 0.75,
  });

  const summaryRows: Array<[string, string, boolean]> = [
    ["Total Quotation Amount (INR)", fmtRs(totalQuote), false],
    ["Previously Verified", fmtRs(prevVerified), false],
    ["Current Verified Payment", fmtRs(input.amountReceivedInr), true],
    ["Total Amount Verified to Date", fmtRs(totalToDate), false],
    ["Outstanding Balance", fmtRs(outstanding), true],
    ["Payment Status", safeAscii(statusLabel), true],
  ];
  let sumY = w.y - 14;
  for (const [label, val, bold] of summaryRows) {
    w.page.drawText(label, {
      x: MARGIN + 12,
      y: sumY,
      size: 8.5,
      font: bold ? fontBold : fontRegular,
      color: COLOR_DARK,
    });
    const vw = (bold ? fontBold : fontRegular).widthOfTextAtSize(val, 8.5);
    w.page.drawText(val, {
      x: MARGIN + CONTENT_WIDTH - vw - 12,
      y: sumY,
      size: 8.5,
      font: bold ? fontBold : fontRegular,
      color: label === "Payment Status" ? (outstanding > 0 ? COLOR_ACCENT : COLOR_PAID) : COLOR_DARK,
    });
    sumY -= 15;
  }

  w.y -= 114;

  const nonSecretQrUrl =
    input.verificationUrl || buildReceiptVerificationPageUrl(input.receiptNumber);
  // Verification Section with embedded scannable QR code (non-secret URL only)
  const qrBuffer = await QRCode.toBuffer(nonSecretQrUrl, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 180,
    color: { dark: "#111018", light: "#FFFFFF" },
  });
  const qrImage = await doc.embedPng(qrBuffer);

  w.page.drawRectangle({
    x: MARGIN,
    y: w.y - 122,
    width: CONTENT_WIDTH,
    height: 126,
    color: rgb(1, 1, 1),
    borderColor: COLOR_ACCENT,
    borderWidth: 1,
  });

  w.page.drawImage(qrImage, {
    x: MARGIN + 14,
    y: w.y - 108,
    width: 92,
    height: 92,
  });

  const vTextX = MARGIN + 120;
  w.page.drawText("DOCUMENT AUTHENTICITY & VERIFICATION", {
    x: vTextX,
    y: w.y - 18,
    size: 9,
    font: fontBold,
    color: COLOR_ACCENT,
  });
  w.page.drawText(
    input.secretVerificationToken
      ? `Secret Verification Token: ${safeAscii(input.secretVerificationToken)}`
      : `Verification Ref: ${safeAscii(input.receiptNumber)}`,
    {
      x: vTextX,
      y: w.y - 34,
      size: 8.5,
      font: fontBold,
      color: COLOR_DARK,
    }
  );
  w.page.drawText("Verify this receipt at /verify-receipt on the official STARKVEN website.", {
    x: vTextX,
    y: w.y - 50,
    size: 8.5,
    font: fontRegular,
    color: COLOR_DARK,
  });
  w.page.drawText(safeAscii(nonSecretQrUrl), {
    x: vTextX,
    y: w.y - 64,
    size: 7.5,
    font: fontRegular,
    color: COLOR_MUTED,
  });
  w.page.drawText(
    "This document confirms the payment recorded by STARKVEN Technologies. It is not a tax invoice unless explicitly issued as one.",
    {
      x: vTextX,
      y: w.y - 84,
      size: 7.5,
      font: fontRegular,
      color: COLOR_PAID,
    }
  );

  w.y -= 134;
  w.finalizeFooters("Computer-generated payment receipt issued by STARKVEN Technologies.");
  return doc.save();
}
