import { createHmac, timingSafeEqual } from "node:crypto";

export type MappedEmailLogStatus =
  | "sent"
  | "delivered"
  | "delivery_delayed"
  | "bounced"
  | "failed";

/**
 * Verifies Resend (Svix) webhook signature:
 * Signed content = `${svixId}.${svixTimestamp}.${rawBody}`
 * Secret format in Resend = `whsec_<base64>`
 */
export function verifyResendWebhookSignature(params: {
  rawBody: string;
  svixId: string | null;
  svixTimestamp: string | null;
  svixSignature: string | null;
  webhookSecret: string;
  toleranceSeconds?: number;
}): boolean {
  const { rawBody, svixId, svixTimestamp, svixSignature, webhookSecret } = params;
  const tolerance = params.toleranceSeconds ?? 300;
  if (!rawBody || !svixId || !svixTimestamp || !svixSignature || !webhookSecret) {
    return false;
  }

  const tsNum = Number(svixTimestamp);
  if (!Number.isFinite(tsNum)) return false;
  const age = Math.abs(Math.floor(Date.now() / 1000) - tsNum);
  if (age > tolerance) return false;

  const secretBody = webhookSecret.startsWith("whsec_")
    ? webhookSecret.slice(6)
    : webhookSecret;
  let secretBytes: Buffer;
  try {
    secretBytes = Buffer.from(secretBody, "base64");
  } catch {
    return false;
  }
  if (secretBytes.length === 0) return false;

  const signedContent = `${svixId}.${svixTimestamp}.${rawBody}`;
  const expectedSig = createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  const signatures = svixSignature
    .split(" ")
    .map((entry) => entry.trim())
    .filter(Boolean);

  return signatures.some((sigEntry) => {
    const commaIdx = sigEntry.indexOf(",");
    if (commaIdx <= 0) return false;
    const version = sigEntry.slice(0, commaIdx);
    const value = sigEntry.slice(commaIdx + 1);
    if (version !== "v1" || !value) return false;
    const actualBuf = Buffer.from(value, "utf8");
    return (
      actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf)
    );
  });
}

export function mapResendWebhookEventToStatus(
  eventType: string
): MappedEmailLogStatus | null {
  switch (eventType.trim().toLowerCase()) {
    case "email.sent":
      return "sent";
    case "email.delivered":
      return "delivered";
    case "email.delivery_delayed":
      return "delivery_delayed";
    case "email.bounced":
      return "bounced";
    case "email.complained":
    case "email.failed":
      return "failed";
    default:
      return null;
  }
}

const STATUS_RANK: Record<string, number> = {
  queued: 10,
  sending: 15,
  retry_pending: 15,
  skipped_unconfigured: 15,
  sent: 20,
  delivery_delayed: 25,
  delivered: 40,
  bounced: 50,
  failed: 50,
  cancelled: 60,
};

/**
 * Prevents out-of-order webhooks (e.g., delayed `email.sent`) from downgrading
 * terminal confirmed states (`delivered`, `bounced`, `failed`, `cancelled`).
 */
export function shouldApplyEmailWebhookStatus(
  currentStatus: string | null | undefined,
  nextStatus: MappedEmailLogStatus
): boolean {
  const cur = (currentStatus || "queued").trim().toLowerCase();
  if (cur === "cancelled") return false;
  if (cur === "delivered" && (nextStatus === "sent" || nextStatus === "delivery_delayed")) {
    return false;
  }
  if ((cur === "bounced" || cur === "failed") && nextStatus === "sent") {
    return false;
  }
  const curRank = STATUS_RANK[cur] ?? 0;
  const nextRank = STATUS_RANK[nextStatus] ?? 0;
  return nextRank >= curRank;
}
