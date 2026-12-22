import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const BASE32_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const DEFAULT_CANONICAL_SITE_URL = "https://starkventechnologies.com";

export interface ReceiptSignaturePayload {
  verificationId: string;
  receiptNumber: string;
  quotationId: string;
  amountReceivedInr: number;
  paymentDate: string;
}

function encodeBytesBase32(bytes: Buffer, targetLen: number): string {
  let bitBuffer = 0;
  let bitCount = 0;
  const chars: string[] = [];
  for (const b of bytes) {
    bitBuffer = (bitBuffer << 8) | b;
    bitCount += 8;
    while (bitCount >= 5) {
      bitCount -= 5;
      chars.push(BASE32_ALPHABET[(bitBuffer >> bitCount) & 31]);
    }
  }
  if (bitCount > 0) {
    chars.push(BASE32_ALPHABET[(bitBuffer << (5 - bitCount)) & 31]);
  }
  return chars.slice(0, targetLen).join("");
}

/**
 * Generates a 256-bit cryptographically secure secret verification token.
 * Format: STV-XXXX-XXXX-XXXX-XXXX-XXXX (20+ chars from 256 random bits).
 * Shown on the PDF receipt once; only its SHA-256 hash is stored in the database.
 */
export function generateSecretVerificationToken(): string {
  const code = encodeBytesBase32(randomBytes(32), 20);
  return `STV-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}-${code.slice(12, 16)}-${code.slice(16, 20)}`;
}

/**
 * Legacy/public verification ID helper (130 bits CSPRNG) retained for compatibility.
 */
export function generateVerificationId(): string {
  const code = encodeBytesBase32(randomBytes(16), 26);
  return `STK-PAY-${code.slice(0, 5)}-${code.slice(5, 10)}-${code.slice(10, 15)}-${code.slice(15, 20)}-${code.slice(20, 26)}`;
}

/**
 * Generates a unique human-readable receipt number: STV-RCP-YYYY-XXXXXXXX.
 */
export function generateReceiptNumber(now = new Date()): string {
  const y = now.getUTCFullYear();
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `STV-RCP-${y}-${suffix}`;
}

export function hashVerificationToken(token: string): string {
  return createHash("sha256")
    .update(token.trim().toUpperCase(), "utf8")
    .digest("hex");
}

export function verifyTokenAgainstHash(token: string, storedHashHex: string | null | undefined): boolean {
  if (!token || !storedHashHex) return false;
  const computed = Buffer.from(hashVerificationToken(token), "hex");
  const stored = Buffer.from(storedHashHex.trim().toLowerCase(), "hex");
  if (computed.length === 0 || computed.length !== stored.length) return false;
  return timingSafeEqual(computed, stored);
}

export function isValidVerificationIdFormat(raw: string | null | undefined): boolean {
  const clean = (raw || "").trim().toUpperCase();
  return /^ST[KV]-(PAY|RCP)-[A-Z0-9-]+$/.test(clean);
}

export function isValidSecretTokenFormat(raw: string | null | undefined): boolean {
  const clean = (raw || "").trim().toUpperCase();
  return /^STV-[A-Z0-9]{4}(-[A-Z0-9]{4}){4}$/.test(clean);
}

function getReceiptHmacSecret(): string | null {
  const explicit = process.env.RECEIPT_HMAC_SECRET?.trim();
  if (explicit) return explicit;
  const serviceRole =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();
  return serviceRole || null;
}

function canonicalPayloadString(payload: ReceiptSignaturePayload): string {
  return [
    payload.verificationId.trim().toUpperCase(),
    payload.receiptNumber.trim().toUpperCase(),
    payload.quotationId.trim().toLowerCase(),
    String(Math.round(payload.amountReceivedInr)),
    payload.paymentDate.trim(),
  ].join("|");
}

export function computeReceiptHmac(payload: ReceiptSignaturePayload): string {
  const secret = getReceiptHmacSecret();
  if (!secret) {
    throw new Error("RECEIPT_HMAC_SECRET (or server-side secret) is required to sign receipts.");
  }
  return createHmac("sha256", secret)
    .update(canonicalPayloadString(payload))
    .digest("hex");
}

export function verifyReceiptHmac(
  payload: ReceiptSignaturePayload,
  signatureHex: string | null | undefined
): boolean {
  const secret = getReceiptHmacSecret();
  if (!secret || !signatureHex) return false;
  const expected = createHmac("sha256", secret)
    .update(canonicalPayloadString(payload))
    .digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signatureHex.trim(), "hex");
  if (a.length === 0 || a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function getCanonicalVerificationBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.toLowerCase();
      if (
        parsed.protocol === "https:" &&
        host !== "localhost" &&
        host !== "127.0.0.1" &&
        !host.endsWith(".local")
      ) {
        return parsed.origin;
      }
    } catch {
      // Fall back to canonical production domain
    }
  }
  return DEFAULT_CANONICAL_SITE_URL;
}

/**
 * Non-secret verification URL embedded into receipt QR codes (never contains the secret token).
 */
export function buildReceiptVerificationPageUrl(receiptNumber: string): string {
  return `${getCanonicalVerificationPageBase()}/verify-receipt?ref=${encodeURIComponent(
    receiptNumber.trim().toUpperCase()
  )}`;
}

function getCanonicalVerificationPageBase(): string {
  return getCanonicalVerificationBaseUrl();
}

export function buildVerificationUrl(verificationId: string): string {
  return `${getCanonicalVerificationBaseUrl()}/verify-payment/${encodeURIComponent(
    verificationId.trim().toUpperCase()
  )}`;
}

export function maskCustomerNamePublic(raw: string | null | undefined): string {
  const clean = (raw || "").trim();
  if (!clean) return "C***";
  return clean
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => (part.length <= 1 ? `${part}***` : `${part[0]}${"*".repeat(Math.min(5, part.length - 1))}`))
    .join(" ");
}

export function maskVerificationIdPublic(raw: string | null | undefined): string {
  const clean = (raw || "").trim().toUpperCase();
  if (!clean) return "—";
  const segments = clean.split("-");
  if (segments.length <= 4) return clean;
  return segments
    .map((seg, idx) => (idx <= 2 || idx === segments.length - 1 ? seg : "*".repeat(seg.length)))
    .join("-");
}

/**
 * Exact integer-based converter for INR amounts into English words (no floating-point math).
 */
export function amountInrToWords(amountInr: number): string {
  const n = Math.max(0, Math.round(amountInr));
  if (n === 0) return "Zero Rupees Only";
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const twoDigits = (num: number): string => {
    if (num < 20) return ones[num];
    const t = Math.floor(num / 10);
    const o = num % 10;
    return o ? `${tens[t]}-${ones[o]}` : tens[t];
  };

  const threeDigits = (num: number): string => {
    const h = Math.floor(num / 100);
    const rem = num % 100;
    if (!h) return twoDigits(rem);
    if (!rem) return `${ones[h]} Hundred`;
    return `${ones[h]} Hundred ${twoDigits(rem)}`;
  };

  const parts: string[] = [];
  let rem = n;
  const crores = Math.floor(rem / 10_000_000);
  rem %= 10_000_000;
  const lakhs = Math.floor(rem / 100_000);
  rem %= 100_000;
  const thousands = Math.floor(rem / 1_000);
  rem %= 1_000;

  if (crores > 0) parts.push(`${threeDigits(crores)} Crore`);
  if (lakhs > 0) parts.push(`${twoDigits(lakhs)} Lakh`);
  if (thousands > 0) parts.push(`${twoDigits(thousands)} Thousand`);
  if (rem > 0) parts.push(threeDigits(rem));

  return `${parts.join(" ")} Rupees Only`;
}
