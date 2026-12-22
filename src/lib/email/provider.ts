import {
  extractEmailAddress,
  isPermittedTestRecipient,
  validateResendSenderConfig,
  type EmailOperatingMode,
  type EmailProviderKind,
  type EmailSenderDiagnostics,
} from "@/lib/email/config-validator";

export interface ProviderAttachment {
  filename: string;
  content: string;
  content_id?: string;
  content_type?: string;
}

export interface EmailDispatchRequest {
  to: string;
  emailType: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string | null;
  attachments?: ProviderAttachment[];
  idempotencyKey?: string | null;
  isTest?: boolean;
}

export interface EmailDispatchResult {
  recipient: string;
  emailType: string;
  subject: string;
  status: "sent" | "failed" | "skipped_unconfigured";
  provider: EmailProviderKind;
  mode: EmailOperatingMode;
  senderEmail: string | null;
  replyToEmail: string | null;
  providerMessageId: string | null;
  error: string | null;
  errorCode: string | null;
  retryable: boolean;
  diagnosticsCode: EmailSenderDiagnostics["statusCode"];
  isTest: boolean;
}

export interface EmailProviderAdapter {
  readonly kind: EmailProviderKind;
  send(
    req: EmailDispatchRequest,
    diagnostics: EmailSenderDiagnostics,
    env: Record<string, string | undefined>
  ): Promise<EmailDispatchResult>;
}

const VALID_RECIPIENT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeProviderErrorMessage(raw: string): string {
  return raw
    .replace(/re_[a-zA-Z0-9_-]{8,}/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[a-zA-Z0-9._-]+/gi, "Bearer [REDACTED]")
    .slice(0, 500);
}

const resendAdapter: EmailProviderAdapter = {
  kind: "resend",
  async send(req, diagnostics, env) {
    const apiKey = env.RESEND_API_KEY?.trim() || "";
    const from = diagnostics.emailFromRaw;
    const replyTo = extractEmailAddress(req.replyTo) || diagnostics.replyToAddress;

    const payloadBody: Record<string, unknown> = {
      from,
      to: [req.to],
      subject: req.subject,
      html: req.html,
      text: req.text,
    };
    if (replyTo) {
      payloadBody.reply_to = replyTo;
    }
    if (req.attachments && req.attachments.length > 0) {
      payloadBody.attachments = req.attachments;
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    };
    if (req.idempotencyKey?.trim()) {
      headers["Idempotency-Key"] = req.idempotencyKey.trim().slice(0, 128);
    }

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers,
        body: JSON.stringify(payloadBody),
        signal: AbortSignal.timeout(12000),
      });

      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        name?: string;
        message?: string;
        error?: { message?: string; name?: string };
      };

      if (!res.ok) {
        const providerMsg = sanitizeProviderErrorMessage(
          data?.message || data?.error?.message || `Resend HTTP ${res.status}`
        );
        const errorCode =
          data?.name || data?.error?.name || `RESEND_HTTP_${res.status}`;
        const retryable = res.status === 429 || res.status >= 500;
        const testingHint = diagnostics.isTestingSender
          ? " | Cause: EMAIL_FROM uses Resend testing address (onboarding@resend.dev), which rejects non-owner recipients until a custom domain is verified."
          : "";

        return {
          recipient: req.to,
          emailType: req.emailType,
          subject: req.subject,
          status: "failed",
          provider: "resend",
          mode: diagnostics.mode,
          senderEmail: diagnostics.senderAddress,
          replyToEmail: replyTo,
          providerMessageId: null,
          error: `${providerMsg}${testingHint}`,
          errorCode,
          retryable,
          diagnosticsCode: diagnostics.statusCode,
          isTest: Boolean(req.isTest),
        };
      }

      return {
        recipient: req.to,
        emailType: req.emailType,
        subject: req.subject,
        status: "sent",
        provider: "resend",
        mode: diagnostics.mode,
        senderEmail: diagnostics.senderAddress,
        replyToEmail: replyTo,
        providerMessageId: data?.id ?? null,
        error: null,
        errorCode: null,
        retryable: false,
        diagnosticsCode: diagnostics.statusCode,
        isTest: Boolean(req.isTest),
      };
    } catch (err) {
      const msg = sanitizeProviderErrorMessage(
        err instanceof Error ? err.message : "Network error contacting Resend API"
      );
      return {
        recipient: req.to,
        emailType: req.emailType,
        subject: req.subject,
        status: "failed",
        provider: "resend",
        mode: diagnostics.mode,
        senderEmail: diagnostics.senderAddress,
        replyToEmail: replyTo,
        providerMessageId: null,
        error: msg,
        errorCode: "RESEND_NETWORK_TIMEOUT",
        retryable: true,
        diagnosticsCode: diagnostics.statusCode,
        isTest: Boolean(req.isTest),
      };
    }
  },
};

const relayAdapter: EmailProviderAdapter = {
  kind: "relay",
  async send(req, diagnostics, env) {
    const relayUrl = (env.EMAIL_RELAY_URL || "").trim();
    const relayToken = (env.EMAIL_RELAY_TOKEN || "").trim();
    const replyTo = extractEmailAddress(req.replyTo) || diagnostics.replyToAddress;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (relayToken) {
      headers.Authorization = `Bearer ${relayToken}`;
    }
    if (req.idempotencyKey?.trim()) {
      headers["Idempotency-Key"] = req.idempotencyKey.trim().slice(0, 128);
    }

    try {
      const res = await fetch(relayUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          from: diagnostics.emailFromRaw,
          to: req.to,
          replyTo,
          subject: req.subject,
          html: req.html,
          text: req.text,
          attachments: req.attachments,
        }),
        signal: AbortSignal.timeout(12000),
      });

      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        messageId?: string;
        message?: string;
      };

      if (!res.ok) {
        return {
          recipient: req.to,
          emailType: req.emailType,
          subject: req.subject,
          status: "failed",
          provider: "relay",
          mode: diagnostics.mode,
          senderEmail: diagnostics.senderAddress,
          replyToEmail: replyTo,
          providerMessageId: null,
          error: sanitizeProviderErrorMessage(data?.message || `Relay HTTP ${res.status}`),
          errorCode: `RELAY_HTTP_${res.status}`,
          retryable: res.status === 429 || res.status >= 500,
          diagnosticsCode: diagnostics.statusCode,
          isTest: Boolean(req.isTest),
        };
      }

      return {
        recipient: req.to,
        emailType: req.emailType,
        subject: req.subject,
        status: "sent",
        provider: "relay",
        mode: diagnostics.mode,
        senderEmail: diagnostics.senderAddress,
        replyToEmail: replyTo,
        providerMessageId: data?.id || data?.messageId || null,
        error: null,
        errorCode: null,
        retryable: false,
        diagnosticsCode: diagnostics.statusCode,
        isTest: Boolean(req.isTest),
      };
    } catch (err) {
      return {
        recipient: req.to,
        emailType: req.emailType,
        subject: req.subject,
        status: "failed",
        provider: "relay",
        mode: diagnostics.mode,
        senderEmail: diagnostics.senderAddress,
        replyToEmail: replyTo,
        providerMessageId: null,
        error: sanitizeProviderErrorMessage(
          err instanceof Error ? err.message : "Network error contacting email relay"
        ),
        errorCode: "RELAY_NETWORK_ERROR",
        retryable: true,
        diagnosticsCode: diagnostics.statusCode,
        isTest: Boolean(req.isTest),
      };
    }
  },
};

export function selectEmailProviderAdapter(kind: EmailProviderKind): EmailProviderAdapter | null {
  if (kind === "resend") return resendAdapter;
  if (kind === "relay") return relayAdapter;
  return null;
}

export async function dispatchTransactionalEmail(
  req: EmailDispatchRequest,
  env: Record<string, string | undefined> = process.env
): Promise<EmailDispatchResult> {
  const diagnostics = validateResendSenderConfig(env);
  const cleanRecipient = (req.to || "").trim();
  const replyTo = extractEmailAddress(req.replyTo) || diagnostics.replyToAddress;

  if (!cleanRecipient || !VALID_RECIPIENT_REGEX.test(cleanRecipient)) {
    return {
      recipient: cleanRecipient,
      emailType: req.emailType,
      subject: req.subject,
      status: "failed",
      provider: diagnostics.provider,
      mode: diagnostics.mode,
      senderEmail: diagnostics.senderAddress,
      replyToEmail: replyTo,
      providerMessageId: null,
      error: "Missing or invalid recipient email address.",
      errorCode: "INVALID_RECIPIENT",
      retryable: false,
      diagnosticsCode: diagnostics.statusCode,
      isTest: Boolean(req.isTest),
    };
  }

  if (
    diagnostics.statusCode === "disabled_mode" ||
    diagnostics.statusCode === "missing_configuration"
  ) {
    return {
      recipient: cleanRecipient,
      emailType: req.emailType,
      subject: req.subject,
      status: "skipped_unconfigured",
      provider: diagnostics.provider,
      mode: diagnostics.mode,
      senderEmail: diagnostics.senderAddress,
      replyToEmail: replyTo,
      providerMessageId: null,
      error: diagnostics.summary,
      errorCode: diagnostics.statusCode.toUpperCase(),
      retryable: false,
      diagnosticsCode: diagnostics.statusCode,
      isTest: Boolean(req.isTest),
    };
  }

  if (diagnostics.isUnauthorizedWebmail) {
    return {
      recipient: cleanRecipient,
      emailType: req.emailType,
      subject: req.subject,
      status: "failed",
      provider: diagnostics.provider,
      mode: diagnostics.mode,
      senderEmail: diagnostics.senderAddress,
      replyToEmail: replyTo,
      providerMessageId: null,
      error: diagnostics.summary,
      errorCode: "WEBMAIL_SENDER_BLOCKED",
      retryable: false,
      diagnosticsCode: diagnostics.statusCode,
      isTest: Boolean(req.isTest),
    };
  }

  // Enforce Mode A recipient safety check BEFORE hitting provider API
  if (
    diagnostics.mode === "mode_a_testing" &&
    !isPermittedTestRecipient(cleanRecipient, diagnostics)
  ) {
    return {
      recipient: cleanRecipient,
      emailType: req.emailType,
      subject: req.subject,
      status: "failed",
      provider: diagnostics.provider,
      mode: diagnostics.mode,
      senderEmail: diagnostics.senderAddress,
      replyToEmail: replyTo,
      providerMessageId: null,
      error: `Testing mode (${diagnostics.senderAddress}) restricts delivery to permitted test recipients (${diagnostics.permittedTestRecipients.join(", ")}). External customer inbox skipped cleanly.`,
      errorCode: "TESTING_MODE_RECIPIENT_RESTRICTED",
      retryable: true,
      diagnosticsCode: diagnostics.statusCode,
      isTest: Boolean(req.isTest),
    };
  }

  const adapter = selectEmailProviderAdapter(diagnostics.provider);
  if (!adapter) {
    return {
      recipient: cleanRecipient,
      emailType: req.emailType,
      subject: req.subject,
      status: "skipped_unconfigured",
      provider: "disabled",
      mode: "mode_d_disabled",
      senderEmail: diagnostics.senderAddress,
      replyToEmail: replyTo,
      providerMessageId: null,
      error: diagnostics.summary,
      errorCode: "PROVIDER_DISABLED",
      retryable: false,
      diagnosticsCode: diagnostics.statusCode,
      isTest: Boolean(req.isTest),
    };
  }

  return adapter.send({ ...req, to: cleanRecipient }, diagnostics, env);
}
