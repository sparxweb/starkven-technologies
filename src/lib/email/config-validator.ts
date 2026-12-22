import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import { extractEmailDomain } from "@/lib/admin/domain-verification";

const UNAUTHORIZED_WEBMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
]);

export type EmailProviderKind = "resend" | "relay" | "disabled";

export type EmailOperatingMode =
  | "mode_a_testing"
  | "mode_b_production"
  | "mode_c_relay"
  | "mode_d_disabled";

export interface EmailSenderDiagnostics {
  provider: EmailProviderKind;
  mode: EmailOperatingMode;
  modeLabel: string;
  apiKeyConfigured: boolean;
  relayUrlConfigured: boolean;
  emailFromRaw: string;
  senderAddress: string | null;
  senderDomain: string | null;
  replyToAddress: string | null;
  managerEmail: string;
  testModeFlag: boolean;
  permittedTestRecipients: string[];
  maxRetries: number;
  webhookSecretConfigured: boolean;
  isTestingSender: boolean;
  isUnauthorizedWebmail: boolean;
  canSendToExternalCustomers: boolean;
  statusCode:
    | "ready_custom_domain"
    | "ready_relay_provider"
    | "testing_sender_restricted"
    | "webmail_domain_blocked"
    | "disabled_mode"
    | "missing_configuration";
  summary: string;
  actionRequired: string | null;
}

export function extractEmailAddress(raw: string | null | undefined): string | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return null;
  const angleMatch = trimmed.match(/<([^>]+)>/);
  const candidate = (angleMatch ? angleMatch[1] : trimmed).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ? candidate : null;
}

export function resolveConfiguredProvider(
  env: Record<string, string | undefined> = process.env
): EmailProviderKind {
  const raw = (env.EMAIL_PROVIDER || "").trim().toLowerCase();
  if (raw === "disabled" || raw === "off" || raw === "none") return "disabled";
  if (raw === "relay" || raw === "smtp_relay" || raw === "smtp") return "relay";
  if (raw === "resend") return "resend";
  if (env.RESEND_API_KEY?.trim()) return "resend";
  if (env.EMAIL_RELAY_URL?.trim()) return "relay";
  return "resend";
}

export function getMaxEmailRetries(
  env: Record<string, string | undefined> = process.env
): number {
  const raw = Number(env.EMAIL_MAX_RETRIES || "5");
  if (!Number.isFinite(raw) || raw < 1) return 5;
  return Math.min(10, Math.floor(raw));
}

export function isPermittedTestRecipient(
  recipient: string,
  diagnostics: EmailSenderDiagnostics
): boolean {
  const clean = extractEmailAddress(recipient);
  if (!clean) return false;
  return diagnostics.permittedTestRecipients.includes(clean);
}

export function validateResendSenderConfig(
  env: Record<string, string | undefined> = process.env
): EmailSenderDiagnostics {
  const provider = resolveConfiguredProvider(env);
  const apiKeyConfigured = Boolean(env.RESEND_API_KEY?.trim());
  const relayUrlRaw = (env.EMAIL_RELAY_URL || "").trim();
  const relayUrlConfigured = /^https?:\/\//i.test(relayUrlRaw);
  const emailFromRaw = env.EMAIL_FROM?.trim() || "";
  const senderAddress = extractEmailAddress(emailFromRaw);
  const senderDomain = extractEmailDomain(emailFromRaw);
  const managerEmail = extractEmailAddress(env.MANAGER_NOTIFICATION_EMAIL) || STARKVEN_CONTACT_EMAIL;
  const replyToAddress =
    extractEmailAddress(env.EMAIL_REPLY_TO) ||
    managerEmail;
  const webhookSecretConfigured = Boolean(env.RESEND_WEBHOOK_SECRET?.trim());
  const testModeFlag = (env.EMAIL_TEST_MODE || "").trim().toLowerCase() === "true";
  const allowlist = (env.EMAIL_TEST_ALLOWLIST || "")
    .split(",")
    .map((e) => extractEmailAddress(e))
    .filter((e): e is string => Boolean(e));
  const permittedTestRecipients = Array.from(new Set([managerEmail, ...allowlist]));
  const maxRetries = getMaxEmailRetries(env);

  if (provider === "disabled") {
    return {
      provider,
      mode: "mode_d_disabled",
      modeLabel: "MODE D — Email Disabled",
      apiKeyConfigured,
      relayUrlConfigured,
      emailFromRaw,
      senderAddress,
      senderDomain,
      replyToAddress,
      managerEmail,
      testModeFlag,
      permittedTestRecipients,
      maxRetries,
      webhookSecretConfigured,
      isTestingSender: false,
      isUnauthorizedWebmail: false,
      canSendToExternalCustomers: false,
      statusCode: "disabled_mode",
      summary:
        "Outbound email sending is disabled (MODE D). Quotations, manual payments, and customer portal records remain operational.",
      actionRequired:
        "Set EMAIL_PROVIDER=resend with RESEND_API_KEY and verified EMAIL_FROM (or configure EMAIL_PROVIDER=relay) when ready to enable emails.",
    };
  }

  if (provider === "relay") {
    if (!relayUrlConfigured || !senderAddress) {
      return {
        provider,
        mode: "mode_d_disabled",
        modeLabel: "MODE C — Relay Misconfigured",
        apiKeyConfigured,
        relayUrlConfigured,
        emailFromRaw,
        senderAddress,
        senderDomain,
        replyToAddress,
        managerEmail,
        testModeFlag,
        permittedTestRecipients,
        maxRetries,
        webhookSecretConfigured,
        isTestingSender: false,
        isUnauthorizedWebmail: false,
        canSendToExternalCustomers: false,
        statusCode: "missing_configuration",
        summary: "Relay provider selected (EMAIL_PROVIDER=relay), but EMAIL_RELAY_URL or EMAIL_FROM is missing/invalid.",
        actionRequired: "Configure an https:// EMAIL_RELAY_URL (with optional EMAIL_RELAY_TOKEN) and valid EMAIL_FROM on the server.",
      };
    }

    if (testModeFlag) {
      return {
        provider,
        mode: "mode_a_testing",
        modeLabel: "MODE A — Testing Mode (Relay)",
        apiKeyConfigured,
        relayUrlConfigured,
        emailFromRaw,
        senderAddress,
        senderDomain,
        replyToAddress,
        managerEmail,
        testModeFlag: true,
        permittedTestRecipients,
        maxRetries,
        webhookSecretConfigured,
        isTestingSender: false,
        isUnauthorizedWebmail: false,
        canSendToExternalCustomers: false,
        statusCode: "testing_sender_restricted",
        summary: `EMAIL_TEST_MODE=true is active (Relay). Recipients are restricted to ${permittedTestRecipients.join(", ")}.`,
        actionRequired: "Set EMAIL_TEST_MODE=false when ready for production client emails.",
      };
    }

    return {
      provider,
      mode: "mode_c_relay",
      modeLabel: "MODE C — Alternative Provider Relay",
      apiKeyConfigured,
      relayUrlConfigured,
      emailFromRaw,
      senderAddress,
      senderDomain,
      replyToAddress,
      managerEmail,
      testModeFlag: false,
      permittedTestRecipients,
      maxRetries,
      webhookSecretConfigured,
      isTestingSender: false,
      isUnauthorizedWebmail: false,
      canSendToExternalCustomers: true,
      statusCode: "ready_relay_provider",
      summary: `Alternative server-side email relay configured for ${senderAddress}.`,
      actionRequired: null,
    };
  }

  // Provider = resend
  if (!apiKeyConfigured || !senderAddress || !senderDomain) {
    const missing = [
      !apiKeyConfigured ? "RESEND_API_KEY" : "",
      !senderAddress ? "EMAIL_FROM" : "",
    ]
      .filter(Boolean)
      .join(" and ");

    return {
      provider,
      mode: "mode_d_disabled",
      modeLabel: "MODE D — Missing Resend Configuration",
      apiKeyConfigured,
      relayUrlConfigured,
      emailFromRaw,
      senderAddress,
      senderDomain,
      replyToAddress,
      managerEmail,
      testModeFlag,
      permittedTestRecipients,
      maxRetries,
      webhookSecretConfigured,
      isTestingSender: false,
      isUnauthorizedWebmail: false,
      canSendToExternalCustomers: false,
      statusCode: "missing_configuration",
      summary: `Email delivery skipped: missing or invalid ${missing} in server environment variables.`,
      actionRequired:
        "Configure RESEND_API_KEY and a verified custom domain EMAIL_FROM (e.g. STARKVEN Technologies <billing@yourdomain.com>).",
    };
  }

  const isTestingSender = senderDomain === "resend.dev";
  const isUnauthorizedWebmail = UNAUTHORIZED_WEBMAIL_DOMAINS.has(senderDomain);

  if (isUnauthorizedWebmail) {
    return {
      provider,
      mode: "mode_d_disabled",
      modeLabel: "MODE D — Blocked Webmail Domain",
      apiKeyConfigured,
      relayUrlConfigured,
      emailFromRaw,
      senderAddress,
      senderDomain,
      replyToAddress,
      managerEmail,
      testModeFlag,
      permittedTestRecipients,
      maxRetries,
      webhookSecretConfigured,
      isTestingSender: false,
      isUnauthorizedWebmail: true,
      canSendToExternalCustomers: false,
      statusCode: "webmail_domain_blocked",
      summary: `EMAIL_FROM domain "${senderDomain}" is a free webmail provider and cannot be verified as a business sender in Resend.`,
      actionRequired:
        "Update EMAIL_FROM to your verified custom STARKVEN domain and set EMAIL_REPLY_TO to your support mailbox.",
    };
  }

  if (isTestingSender || testModeFlag) {
    return {
      provider,
      mode: "mode_a_testing",
      modeLabel: isTestingSender
        ? "MODE A — Resend Testing Sender (onboarding@resend.dev)"
        : "MODE A — Testing Mode (EMAIL_TEST_MODE=true)",
      apiKeyConfigured,
      relayUrlConfigured,
      emailFromRaw,
      senderAddress,
      senderDomain,
      replyToAddress,
      managerEmail,
      testModeFlag: true,
      permittedTestRecipients,
      maxRetries,
      webhookSecretConfigured,
      isTestingSender,
      isUnauthorizedWebmail: false,
      canSendToExternalCustomers: false,
      statusCode: "testing_sender_restricted",
      summary: isTestingSender
        ? `EMAIL_FROM uses Resend testing address (${senderAddress}). Recipients are restricted to permitted test addresses (${permittedTestRecipients.join(", ")}). External client emails will fail until a custom domain is verified.`
        : `EMAIL_TEST_MODE=true is active. External client emails are withheld; only permitted test addresses (${permittedTestRecipients.join(", ")}) may receive test dispatches.`,
      actionRequired: isTestingSender
        ? "Verify your business domain in Resend Dashboard -> Domains (SPF, DKIM, DMARC) and set EMAIL_FROM to an address on that domain."
        : "Set EMAIL_TEST_MODE=false in production when ready for external customer delivery.",
    };
  }

  return {
    provider,
    mode: "mode_b_production",
    modeLabel: "MODE B — Resend Production Custom Domain",
    apiKeyConfigured,
    relayUrlConfigured,
    emailFromRaw,
    senderAddress,
    senderDomain,
    replyToAddress,
    managerEmail,
    testModeFlag: false,
    permittedTestRecipients,
    maxRetries,
    webhookSecretConfigured,
    isTestingSender: false,
    isUnauthorizedWebmail: false,
    canSendToExternalCustomers: true,
    statusCode: "ready_custom_domain",
    summary: `Resend production mode active for sender domain "${senderDomain}" (${senderAddress}).`,
    actionRequired: webhookSecretConfigured
      ? null
      : "Configure RESEND_WEBHOOK_SECRET and register /api/webhooks/resend for delivery/bounce confirmation events.",
  };
}
