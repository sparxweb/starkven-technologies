import { createHmac, timingSafeEqual } from "node:crypto";

export type GatewayProvider = "razorpay" | "stripe" | "none";

export interface PaymentGatewayStatus {
  configured: boolean;
  provider: GatewayProvider;
  webhookConfigured: boolean;
  missingVariables: string[];
  message: string;
}

export function getPaymentGatewayConfigStatus(): PaymentGatewayStatus {
  const hasRazorpayKeys = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );
  const hasRazorpayWebhook = Boolean(process.env.RAZORPAY_WEBHOOK_SECRET?.trim());

  const hasStripeKeys = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  const hasStripeWebhook = Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim());

  if (hasRazorpayKeys) {
    return {
      configured: hasRazorpayWebhook,
      provider: "razorpay",
      webhookConfigured: hasRazorpayWebhook,
      missingVariables: hasRazorpayWebhook ? [] : ["RAZORPAY_WEBHOOK_SECRET"],
      message: hasRazorpayWebhook
        ? "Razorpay gateway & signed webhook verification are configured."
        : "Razorpay keys are present, but RAZORPAY_WEBHOOK_SECRET is required for signed payment verification.",
    };
  }

  if (hasStripeKeys) {
    return {
      configured: hasStripeWebhook,
      provider: "stripe",
      webhookConfigured: hasStripeWebhook,
      missingVariables: hasStripeWebhook ? [] : ["STRIPE_WEBHOOK_SECRET"],
      message: hasStripeWebhook
        ? "Stripe gateway & signed webhook verification are configured."
        : "Stripe secret key is present, but STRIPE_WEBHOOK_SECRET is required for signed payment verification.",
    };
  }

  return {
    configured: false,
    provider: "none",
    webhookConfigured: false,
    missingVariables: [
      "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET (or STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET)",
    ],
    message:
      "Online payment gateway is not configured in this environment. Payments currently follow verified manual bank/UPI instructions and manager receipt issuance.",
  };
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!rawBody || !signatureHeader || !webhookSecret) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  stripeSigHeader: string | null,
  webhookSecret: string,
  toleranceSeconds = 300
): boolean {
  if (!rawBody || !stripeSigHeader || !webhookSecret) return false;
  const parts = stripeSigHeader.split(",").map((p) => p.trim());
  const tsPart = parts.find((p) => p.startsWith("t="));
  const v1Parts = parts.filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!tsPart || v1Parts.length === 0) return false;

  const timestamp = Number(tsPart.slice(2));
  if (!Number.isFinite(timestamp)) return false;
  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - timestamp);
  if (ageSeconds > toleranceSeconds) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = createHmac("sha256", webhookSecret)
    .update(signedPayload)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");

  return v1Parts.some((sig) => {
    const actualBuf = Buffer.from(sig, "utf8");
    return actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf);
  });
}
