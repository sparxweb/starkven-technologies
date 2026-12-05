import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import type { ProjectEstimateResult } from "@/config/configurator";

export interface EmailSendOutcome {
  recipient: string;
  status: "sent" | "failed" | "skipped_unconfigured";
  providerMessageId: string | null;
  error: string | null;
}

export interface QuotationEmailPayload {
  quoteRef: string;
  submittedAtIso: string;
  fullName: string;
  email: string;
  businessName: string;
  phone: string;
  websiteUrl: string;
  notes: string;
  estimate: ProjectEstimateResult;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function renderItemsRowsHtml(estimate: ProjectEstimateResult): string {
  if (estimate.selectedItems.length === 0) {
    return `<tr><td colspan="4" style="padding:10px;border-bottom:1px solid #e6e4f0;color:#4a4958;">No additional add-ons selected.</td></tr>`;
  }

  return estimate.selectedItems
    .map((item) => {
      const unitLabel =
        item.pricingStatus === "priced"
          ? `${formatInr(item.unitPriceInr)}${item.billingType === "monthly" ? "/mo" : ""}`
          : "Custom quotation";
      const totalLabel =
        item.pricingStatus === "priced"
          ? `${formatInr(item.lineTotalInr)}${item.billingType === "monthly" ? "/mo" : ""}`
          : "As quoted";
      return `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;color:#111018;">
            <strong>${escapeHtml(item.label)}</strong><br />
            <span style="font-size:12px;color:#4a4958;">${escapeHtml(item.billingLabel)}</span>
          </td>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;text-align:center;color:#111018;">${item.quantity}</td>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;text-align:right;color:#111018;">${escapeHtml(unitLabel)}</td>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;text-align:right;font-weight:600;color:#6d28d9;">${escapeHtml(totalLabel)}</td>
        </tr>
      `;
    })
    .join("");
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<EmailSendOutcome> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      recipient: params.to,
      status: "skipped_unconfigured",
      providerMessageId: null,
      error: "RESEND_API_KEY is not configured in environment variables.",
    };
  }

  const from =
    process.env.EMAIL_FROM?.trim() ||
    `STARKVEN Technologies <${STARKVEN_CONTACT_EMAIL}>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: { message?: string };
    };

    if (!res.ok) {
      return {
        recipient: params.to,
        status: "failed",
        providerMessageId: null,
        error: data?.message || data?.error?.message || `HTTP ${res.status}`,
      };
    }

    return {
      recipient: params.to,
      status: "sent",
      providerMessageId: data?.id ?? null,
      error: null,
    };
  } catch (err) {
    return {
      recipient: params.to,
      status: "failed",
      providerMessageId: null,
      error: err instanceof Error ? err.message : "Network error sending email",
    };
  }
}

export async function sendQuotationSubmissionEmails(
  payload: QuotationEmailPayload
): Promise<{
  manager: EmailSendOutcome;
  client: EmailSendOutcome;
}> {
  const managerEmail =
    process.env.MANAGER_NOTIFICATION_EMAIL?.trim() || STARKVEN_CONTACT_EMAIL;
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");
  const adminUrl = `${siteUrl}/admin`;
  const submittedDate = new Date(payload.submittedAtIso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const itemsHtml = renderItemsRowsHtml(payload.estimate);

  const managerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies — Manager Alert</p>
        <h1 style="margin:6px 0 0;font-size:20px;">New Unpaid Quotation Request: ${escapeHtml(payload.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:13px;color:#92400e;">
          <strong>Payment Status: UNPAID</strong> — This is a quotation request awaiting manual review and payment instructions. Do not treat as a paid invoice.
        </p>

        <h2 style="font-size:15px;margin:0 0 8px;">Client Details</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
          <tr><td style="padding:4px 0;color:#4a4958;width:160px;">Quotation Reference</td><td><strong>${escapeHtml(payload.quoteRef)}</strong></td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Submitted At</td><td>${escapeHtml(submittedDate)}</td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Client Full Name</td><td>${escapeHtml(payload.fullName)}</td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Client Email</td><td><a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Business Name</td><td>${escapeHtml(payload.businessName || "Not provided")}</td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">WhatsApp / Phone</td><td>${escapeHtml(payload.phone || "Not provided")}</td></tr>
          ${payload.websiteUrl ? `<tr><td style="padding:4px 0;color:#4a4958;">Website URL</td><td>${escapeHtml(payload.websiteUrl)}</td></tr>` : ""}
        </table>

        <h2 style="font-size:15px;margin:0 0 8px;">Selected Package &amp; Add-Ons</h2>
        <p style="margin:0 0 10px;font-size:13px;">
          <strong>${escapeHtml(payload.estimate.packageName)}</strong> —
          Setup: ${formatInr(payload.estimate.packageSetupFeeInr)} ·
          Monthly: ${formatInr(payload.estimate.packageMonthlyFeeInr)}/mo
        </p>

        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
          <thead>
            <tr style="background:#faf9fe;">
              <th style="padding:10px;text-align:left;border-bottom:1px solid #e6e4f0;">Add-On</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #e6e4f0;">Qty</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Unit Price</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:13px;margin-bottom:20px;">
          <p style="margin:0 0 6px;"><strong>First Payment Total (STARKVEN):</strong> ${formatInr(payload.estimate.firstPaymentTotalInr)}</p>
          <p style="margin:0 0 6px;"><strong>Recurring Monthly Total (STARKVEN):</strong> ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo</p>
          <p style="margin:0 0 6px;"><strong>Meta Ad Budget (Separate, client-paid):</strong> ${formatInr(payload.estimate.adBudgetInr)}/mo</p>
          <p style="margin:0;color:#4a4958;font-size:12px;">Taxes: Handled according to applicable tax requirements (no unconfigured tax added).</p>
        </div>

        ${payload.notes ? `<p style="font-size:13px;margin:0 0 20px;"><strong>Client Notes:</strong> ${escapeHtml(payload.notes)}</p>` : ""}

        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:11px 18px;border-radius:999px;font-size:13px;font-weight:600;">
          Open Manager Dashboard (/admin)
        </a>
      </div>
    </div>
  `;

  const clientHtml = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Quotation Request Received — ${escapeHtml(payload.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 14px;font-size:14px;">Hi ${escapeHtml(payload.fullName)},</p>
        <p style="margin:0 0 16px;font-size:14px;">
          Thank you for submitting your project quotation request with <strong>STARKVEN Technologies</strong>.
          Your quotation has been saved with status <strong>UNPAID</strong> and is currently awaiting manager review.
        </p>
        <p style="margin:0 0 16px;padding:10px 14px;background:#f4f0ff;border:1px solid #d1cce6;border-radius:8px;font-size:13px;color:#111018;">
          <strong>Next Step:</strong> This is an unpaid quotation acknowledgement, not a paid invoice. Our team will review your scope and send official payment instructions to <strong>${escapeHtml(payload.email)}</strong>.
        </p>

        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Quotation Reference:</strong> ${escapeHtml(payload.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>Selected Package:</strong> ${escapeHtml(payload.estimate.packageName)}</p>
          <p style="margin:0 0 6px;"><strong>First Payment Total:</strong> ${formatInr(payload.estimate.firstPaymentTotalInr)}</p>
          <p style="margin:0 0 6px;"><strong>Recurring Monthly Total:</strong> ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo</p>
          <p style="margin:0;"><strong>Meta Ad Budget (Separate, paid directly to Meta):</strong> ${formatInr(payload.estimate.adBudgetInr)}/mo</p>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <thead>
            <tr style="background:#faf9fe;">
              <th style="padding:10px;text-align:left;border-bottom:1px solid #e6e4f0;">Add-On</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #e6e4f0;">Qty</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Unit Price</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <p style="margin:0;font-size:12px;color:#4a4958;">
          Questions? Reply to <a href="mailto:${escapeHtml(STARKVEN_CONTACT_EMAIL)}">${escapeHtml(STARKVEN_CONTACT_EMAIL)}</a>.
        </p>
      </div>
    </div>
  `;

  const [manager, client] = await Promise.all([
    sendViaResend({
      to: managerEmail,
      subject: `[UNPAID Quotation ${payload.quoteRef}] ${payload.fullName} — ${payload.estimate.packageName}`,
      html: managerHtml,
      replyTo: payload.email,
    }),
    sendViaResend({
      to: payload.email,
      subject: `STARKVEN Quotation Request Received (${payload.quoteRef}) — Unpaid`,
      html: clientHtml,
      replyTo: managerEmail,
    }),
  ]);

  return { manager, client };
}
