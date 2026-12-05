import type { SupabaseClient } from "@supabase/supabase-js";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import type { ProjectEstimateResult } from "@/config/configurator";

export interface EmailSendOutcome {
  recipient: string;
  emailType: string;
  subject: string;
  status: "sent" | "failed" | "skipped_unconfigured";
  providerMessageId: string | null;
  error: string | null;
}

export interface SavedQuotationItemEmailRow {
  service_name: string;
  service_description?: string;
  billing_type: string;
  quantity: number;
  unit_price_inr: number;
  line_total_inr: number;
}

export interface QuotationEmailPayload {
  quotationId?: string;
  customerId?: string;
  quoteRef: string;
  submittedAtIso: string;
  fullName: string;
  email: string;
  businessName: string;
  phone: string;
  websiteUrl: string;
  notes: string;
  estimate: ProjectEstimateResult;
  savedItems?: SavedQuotationItemEmailRow[];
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

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

function getManagerEmail(): string {
  return process.env.MANAGER_NOTIFICATION_EMAIL?.trim() || STARKVEN_CONTACT_EMAIL;
}

function renderItemsRowsHtml(
  estimate: ProjectEstimateResult,
  savedItems?: SavedQuotationItemEmailRow[]
): string {
  const rows =
    savedItems && savedItems.length > 0
      ? savedItems.map((i) => ({
          label: i.service_name,
          description: i.service_description || "",
          billingType: i.billing_type,
          quantity: i.quantity,
          unitPriceInr: i.unit_price_inr,
          lineTotalInr: i.line_total_inr,
          isCustom: i.billing_type === "custom_quote",
        }))
      : estimate.selectedItems.map((i) => ({
          label: i.label,
          description: i.description,
          billingType: i.billingType,
          quantity: i.quantity,
          unitPriceInr: i.unitPriceInr,
          lineTotalInr: i.lineTotalInr,
          isCustom: i.pricingStatus === "requires_quotation",
        }));

  if (rows.length === 0) {
    return `<tr><td colspan="4" style="padding:10px;border-bottom:1px solid #e6e4f0;color:#4a4958;">No additional add-ons selected.</td></tr>`;
  }

  return rows
    .map((item) => {
      const unitLabel = item.isCustom
        ? "Custom quotation"
        : `${formatInr(item.unitPriceInr)}${item.billingType === "monthly" ? "/mo" : ""}`;
      const totalLabel = item.isCustom
        ? "As quoted"
        : `${formatInr(item.lineTotalInr)}${item.billingType === "monthly" ? "/mo" : ""}`;
      return `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;color:#111018;">
            <strong>${escapeHtml(item.label)}</strong> (${escapeHtml(item.billingType)})
            ${item.description ? `<br /><span style="font-size:12px;color:#4a4958;">${escapeHtml(item.description)}</span>` : ""}
          </td>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;text-align:center;color:#111018;">${item.quantity}</td>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;text-align:right;color:#111018;">${escapeHtml(unitLabel)}</td>
          <td style="padding:10px;border-bottom:1px solid #e6e4f0;text-align:right;font-weight:600;color:#6d28d9;">${escapeHtml(totalLabel)}</td>
        </tr>
      `;
    })
    .join("");
}

export async function sendViaResend(params: {
  to: string;
  emailType: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  supabase?: SupabaseClient | null;
  quotationId?: string | null;
}): Promise<EmailSendOutcome> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();

  let outcome: EmailSendOutcome;

  if (!apiKey || !from) {
    const missing = [!apiKey ? "RESEND_API_KEY" : "", !from ? "EMAIL_FROM" : ""]
      .filter(Boolean)
      .join(" and ");
    outcome = {
      recipient: params.to,
      emailType: params.emailType,
      subject: params.subject,
      status: "skipped_unconfigured",
      providerMessageId: null,
      error: `${missing} not configured in environment variables.`,
    };
  } else {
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
          text: params.text,
          ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
        error?: { message?: string };
      };

      if (!res.ok) {
        outcome = {
          recipient: params.to,
          emailType: params.emailType,
          subject: params.subject,
          status: "failed",
          providerMessageId: null,
          error: data?.message || data?.error?.message || `HTTP ${res.status}`,
        };
      } else {
        outcome = {
          recipient: params.to,
          emailType: params.emailType,
          subject: params.subject,
          status: "sent",
          providerMessageId: data?.id ?? null,
          error: null,
        };
      }
    } catch (err) {
      outcome = {
        recipient: params.to,
        emailType: params.emailType,
        subject: params.subject,
        status: "failed",
        providerMessageId: null,
        error: err instanceof Error ? err.message : "Network error sending email",
      };
    }
  }

  if (params.supabase && params.quotationId) {
    try {
      await params.supabase.rpc("log_email_delivery_event", {
        p_quotation_id: params.quotationId,
        p_recipient_email: outcome.recipient,
        p_email_type: outcome.emailType,
        p_subject: outcome.subject,
        p_status: outcome.status,
        p_provider_message_id: outcome.providerMessageId,
        p_error_message: outcome.error,
      });
    } catch {
      // Do not fail primary flow if log RPC (007) has not been executed yet
    }
  }

  return outcome;
}

export async function sendQuotationSubmissionEmails(
  payload: QuotationEmailPayload,
  supabase?: SupabaseClient | null
): Promise<{
  manager: EmailSendOutcome;
  client: EmailSendOutcome;
}> {
  const managerEmail = getManagerEmail();
  const siteUrl = getSiteUrl();
  const adminUrl = payload.quotationId
    ? `${siteUrl}/admin/quotations/${payload.quotationId}`
    : `${siteUrl}/admin/quotations`;
  const portalUrl = payload.quotationId
    ? `${siteUrl}/portal/requests/${payload.quotationId}`
    : `${siteUrl}/portal/requests`;
  const pdfUrl = payload.quotationId
    ? `${siteUrl}/api/portal/quotations/${payload.quotationId}/pdf`
    : portalUrl;

  const submittedDate = new Date(payload.submittedAtIso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const itemsHtml = renderItemsRowsHtml(payload.estimate, payload.savedItems);
  const textSource =
    payload.savedItems && payload.savedItems.length > 0
      ? payload.savedItems.map((i) => ({
          label: i.service_name,
          description: i.service_description || "",
          billingType: i.billing_type,
          quantity: i.quantity,
          unitPriceInr: i.unit_price_inr,
          lineTotalInr: i.line_total_inr,
          isCustom: i.billing_type === "custom_quote",
        }))
      : payload.estimate.selectedItems.map((i) => ({
          label: i.label,
          description: i.description,
          billingType: i.billingType,
          quantity: i.quantity,
          unitPriceInr: i.unitPriceInr,
          lineTotalInr: i.lineTotalInr,
          isCustom: i.pricingStatus === "requires_quotation",
        }));

  const itemsText =
    textSource.length === 0
      ? "None"
      : textSource
          .map(
            (i) =>
              `- ${i.label} (${i.billingType} x ${i.quantity} @ ${
                i.isCustom ? "Custom quote" : formatInr(i.unitPriceInr)
              }): ${i.isCustom ? "As quoted" : formatInr(i.lineTotalInr)}${
                i.description ? ` — ${i.description}` : ""
              }`
          )
          .join("\n");

  const managerSubject = `[UNPAID Quotation ${payload.quoteRef}] ${payload.fullName} — ${payload.estimate.packageName}`;
  const managerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies — Manager Alert</p>
        <h1 style="margin:6px 0 0;font-size:20px;">New Unpaid Quotation Request: ${escapeHtml(payload.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:13px;color:#92400e;">
          <strong>Payment Status: UNPAID</strong> — Review and send payment instructions manually from the Admin Dashboard.
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
          <tr><td style="padding:4px 0;color:#4a4958;width:180px;">Quotation Reference</td><td><strong>${escapeHtml(payload.quoteRef)}</strong></td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Submitted Date &amp; Time</td><td>${escapeHtml(submittedDate)}</td></tr>
          ${payload.customerId ? `<tr><td style="padding:4px 0;color:#4a4958;">Customer Account ID (Internal)</td><td style="font-family:monospace;font-size:12px;">${escapeHtml(payload.customerId)}</td></tr>` : ""}
          <tr><td style="padding:4px 0;color:#4a4958;">Customer Full Name</td><td>${escapeHtml(payload.fullName)}</td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Customer Email</td><td><a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Business / Brand Name</td><td>${escapeHtml(payload.businessName || "Not provided")}</td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">WhatsApp / Phone</td><td>${escapeHtml(payload.phone || "Not provided")}</td></tr>
          <tr><td style="padding:4px 0;color:#4a4958;">Website URL</td><td>${escapeHtml(payload.websiteUrl || "Not provided")}</td></tr>
        </table>
        <p style="margin:0 0 10px;font-size:13px;">
          <strong>Selected Package: ${escapeHtml(payload.estimate.packageName)}</strong> —
          Setup Charge: ${formatInr(payload.estimate.packageSetupFeeInr)} ·
          Monthly Charge: ${formatInr(payload.estimate.packageMonthlyFeeInr)}/mo
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
          <thead>
            <tr style="background:#faf9fe;">
              <th style="padding:10px;text-align:left;border-bottom:1px solid #e6e4f0;">Service / Add-On</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #e6e4f0;">Qty</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Unit Price</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Subtotal</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:13px;margin-bottom:20px;">
          <p style="margin:0 0 5px;"><strong>Setup Charge:</strong> ${formatInr(payload.estimate.packageSetupFeeInr)}</p>
          <p style="margin:0 0 5px;"><strong>One-Time / Per-Item Add-Ons:</strong> ${formatInr(payload.estimate.addonsOneTimeInr)}</p>
          <p style="margin:0 0 5px;"><strong>Package Monthly Charge:</strong> ${formatInr(payload.estimate.packageMonthlyFeeInr)}/mo</p>
          <p style="margin:0 0 5px;"><strong>Monthly Add-Ons:</strong> ${formatInr(payload.estimate.addonsMonthlyInr)}/mo</p>
          <p style="margin:8px 0 5px;border-top:1px solid #e6e4f0;padding-top:8px;"><strong>First-Month Total (STARKVEN):</strong> ${formatInr(payload.estimate.firstPaymentTotalInr)}</p>
          <p style="margin:0 0 5px;"><strong>Recurring Monthly Total (STARKVEN):</strong> ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo</p>
          <p style="margin:0;"><strong>Advertising Budget (Separate):</strong> ${formatInr(payload.estimate.adBudgetInr)}/mo</p>
        </div>
        <p style="font-size:13px;margin:0 0 20px;"><strong>Project Notes &amp; Requirements:</strong> ${escapeHtml(payload.notes || "None provided")}</p>
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:11px 18px;border-radius:999px;font-size:13px;font-weight:600;">
          Open in Admin Dashboard
        </a>
      </div>
    </div>
  `;
  const managerText = `New UNPAID Quotation Request: ${payload.quoteRef}\nSubmitted: ${submittedDate}\nCustomer ID (Internal): ${payload.customerId || "N/A"}\nCustomer: ${payload.fullName} (${payload.email})\nBusiness: ${payload.businessName || "N/A"}\nWhatsApp/Phone: ${payload.phone || "N/A"}\nWebsite: ${payload.websiteUrl || "N/A"}\nPackage: ${payload.estimate.packageName} (Setup ${formatInr(payload.estimate.packageSetupFeeInr)}, Monthly ${formatInr(payload.estimate.packageMonthlyFeeInr)}/mo)\nAdd-Ons:\n${itemsText}\nOne-Time Add-Ons: ${formatInr(payload.estimate.addonsOneTimeInr)}\nMonthly Add-Ons: ${formatInr(payload.estimate.addonsMonthlyInr)}/mo\nFirst-Month Total: ${formatInr(payload.estimate.firstPaymentTotalInr)}\nRecurring Monthly Total: ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo\nAdvertising Budget (Separate): ${formatInr(payload.estimate.adBudgetInr)}/mo\nNotes: ${payload.notes || "None"}\nAdmin Link: ${adminUrl}`;

  const clientSubject = `STARKVEN Technologies — Quotation Received [${payload.quoteRef}]`;
  const clientHtml = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Quotation Received — ${escapeHtml(payload.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 14px;font-size:14px;">Hi ${escapeHtml(payload.fullName)},</p>
        <p style="margin:0 0 16px;font-size:14px;">
          We have received your quotation request. Your quotation status is <strong>UNPAID</strong>.
          This is an acknowledgement only, not a payment receipt.
        </p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Quotation Reference:</strong> ${escapeHtml(payload.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>Package:</strong> ${escapeHtml(payload.estimate.packageName)}</p>
          <p style="margin:0 0 6px;"><strong>First Payment Total:</strong> ${formatInr(payload.estimate.firstPaymentTotalInr)}</p>
          <p style="margin:0 0 6px;"><strong>Recurring Monthly Total:</strong> ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo</p>
          <p style="margin:0;"><strong>Meta Ad Budget (Separate):</strong> ${formatInr(payload.estimate.adBudgetInr)}/mo</p>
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
        <p style="margin:0 0 16px;font-size:13px;color:#4a4958;">
          Next step: Our team will review your scope and send official payment instructions to ${escapeHtml(payload.email)}.
        </p>
        <a href="${escapeHtml(pdfUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;margin-right:8px;">
          Download Quotation PDF
        </a>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;border:1px solid #d1cce6;color:#111018;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          View in Portal
        </a>
      </div>
    </div>
  `;
  const clientText = `Hi ${payload.fullName},\n\nWe received your quotation request (${payload.quoteRef}). Status: UNPAID.\nThis is an acknowledgement, not a payment receipt.\nPackage: ${payload.estimate.packageName}\nFirst Payment: ${formatInr(payload.estimate.firstPaymentTotalInr)}\nRecurring Monthly: ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo\nDownload PDF: ${pdfUrl}\nView in Portal: ${portalUrl}`;

  const [manager, client] = await Promise.all([
    sendViaResend({
      to: managerEmail,
      emailType: "manager_new_quotation",
      subject: managerSubject,
      html: managerHtml,
      text: managerText,
      replyTo: payload.email,
      supabase,
      quotationId: payload.quotationId ?? null,
    }),
    sendViaResend({
      to: payload.email,
      emailType: "client_quotation_acknowledgement",
      subject: clientSubject,
      html: clientHtml,
      text: clientText,
      replyTo: managerEmail,
      supabase,
      quotationId: payload.quotationId ?? null,
    }),
  ]);

  return { manager, client };
}

export async function sendPaymentInstructionsEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  amountPayableInr: number;
  method: string;
  instructions: string;
  deadline?: string | null;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const portalUrl = `${siteUrl}/portal/requests/${params.quotationId}`;
  const managerEmail = getManagerEmail();
  const subject = `STARKVEN Payment Instructions — ${params.quoteRef}`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Payment Instructions — ${escapeHtml(params.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 16px;">Please find the verified payment instructions for your quotation <strong>${escapeHtml(params.quoteRef)}</strong>:</p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Amount Payable:</strong> ${formatInr(params.amountPayableInr)}</p>
          <p style="margin:0 0 6px;"><strong>Payment Method:</strong> ${escapeHtml(params.method)}</p>
          ${params.deadline ? `<p style="margin:0 0 6px;"><strong>Payment Deadline:</strong> ${escapeHtml(params.deadline)}</p>` : ""}
          <p style="margin:8px 0 0;white-space:pre-line;"><strong>Instructions:</strong><br/>${escapeHtml(params.instructions)}</p>
        </div>
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">
          <strong>Important:</strong> Payment is not yet confirmed. After paying, reply to ${escapeHtml(managerEmail)} with your transaction reference so our manager can verify it and issue your paid receipt.
        </p>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          View Quotation in Portal
        </a>
      </div>
    </div>
  `;

  const text = `Hi ${params.customerName},\n\nPayment instructions for ${params.quoteRef}:\nAmount Payable: ${formatInr(params.amountPayableInr)}\nMethod: ${params.method}\n${params.deadline ? `Deadline: ${params.deadline}\n` : ""}Instructions:\n${params.instructions}\n\nNote: Payment is not yet confirmed until verified by STARKVEN.\nPortal: ${portalUrl}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "payment_instructions",
    subject,
    html,
    text,
    replyTo: managerEmail,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}

export async function sendPaidReceiptEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  invoiceId: string;
  billingId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  amountReceivedInr: number;
  recurringMonthlyInr: number;
  paymentDate: string;
  paymentMethod: string;
  paymentReference?: string;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const receiptPdfUrl = `${siteUrl}/api/portal/invoices/${params.invoiceId}/pdf`;
  const portalUrl = `${siteUrl}/portal/invoices/${params.invoiceId}`;
  const managerEmail = getManagerEmail();
  const subject = `STARKVEN Payment Confirmed — Billing ID ${params.billingId} (${params.quoteRef})`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies — Official Receipt</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Payment Confirmed — Billing ID ${escapeHtml(params.billingId)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 16px;">Your payment has been manually verified and confirmed by STARKVEN Technologies.</p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Unique Billing ID:</strong> <span style="font-family:monospace;font-size:15px;">${escapeHtml(params.billingId)}</span></p>
          <p style="margin:0 0 6px;"><strong>Quotation Reference:</strong> ${escapeHtml(params.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>Amount Received:</strong> ${formatInr(params.amountReceivedInr)}</p>
          <p style="margin:0 0 6px;"><strong>Payment Date:</strong> ${escapeHtml(params.paymentDate)}</p>
          <p style="margin:0 0 6px;"><strong>Payment Method:</strong> ${escapeHtml(params.paymentMethod)}</p>
          ${params.paymentReference ? `<p style="margin:0 0 6px;"><strong>Reference:</strong> ${escapeHtml(params.paymentReference)}</p>` : ""}
          <p style="margin:0;"><strong>Future Recurring Monthly Charge:</strong> ${formatInr(params.recurringMonthlyInr)}/mo (billed separately)</p>
        </div>
        <a href="${escapeHtml(receiptPdfUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;margin-right:8px;">
          Download Paid Receipt PDF
        </a>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;border:1px solid #d1cce6;color:#111018;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          View in Portal
        </a>
      </div>
    </div>
  `;

  const text = `Hi ${params.customerName},\n\nPayment confirmed!\nBilling ID: ${params.billingId}\nQuotation Ref: ${params.quoteRef}\nAmount Received: ${formatInr(params.amountReceivedInr)}\nDate: ${params.paymentDate}\nMethod: ${params.paymentMethod}\nDownload Paid Receipt: ${receiptPdfUrl}\nPortal: ${portalUrl}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "paid_receipt",
    subject,
    html,
    text,
    replyTo: managerEmail,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}

export async function sendCancellationEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  reason: string;
}): Promise<EmailSendOutcome> {
  const managerEmail = getManagerEmail();
  const subject = `STARKVEN Quotation Update (${params.quoteRef}) — Cancelled`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <h1 style="margin:0;font-size:18px;">Quotation Cancelled — ${escapeHtml(params.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 12px;">Your quotation <strong>${escapeHtml(params.quoteRef)}</strong> has been cancelled.</p>
        <p style="margin:0 0 16px;"><strong>Reason:</strong> ${escapeHtml(params.reason)}</p>
        <p style="margin:0;font-size:12px;color:#4a4958;">Questions? Contact ${escapeHtml(managerEmail)}.</p>
      </div>
    </div>
  `;
  const text = `Hi ${params.customerName},\n\nYour quotation ${params.quoteRef} has been cancelled.\nReason: ${params.reason}\nContact: ${managerEmail}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "quotation_cancelled",
    subject,
    html,
    text,
    replyTo: managerEmail,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}
