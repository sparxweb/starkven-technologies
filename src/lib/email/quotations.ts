import type { SupabaseClient } from "@supabase/supabase-js";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import type { ProjectEstimateResult } from "@/config/configurator";
import type { SupportedLanguage } from "@/config/locale";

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
  lang?: SupportedLanguage;
}

export async function lookupCustomerPreferredLanguage(
  supabase: SupabaseClient | null | undefined,
  customerId: string | null | undefined
): Promise<SupportedLanguage> {
  if (!supabase || !customerId) return "en";
  try {
    const { data } = await supabase
      .from("profiles")
      .select("preferred_language")
      .eq("id", customerId)
      .maybeSingle();
    return data?.preferred_language === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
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

  const isFr = payload.lang === "fr";
  const clientSubject = isFr
    ? `STARKVEN Technologies — Demande de devis reçue [${payload.quoteRef}]`
    : `STARKVEN Technologies — Quotation Received [${payload.quoteRef}]`;
  const clientHtml = isFr
    ? `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Demande de devis reçue — ${escapeHtml(payload.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 14px;font-size:14px;">Bonjour ${escapeHtml(payload.fullName)},</p>
        <p style="margin:0 0 16px;font-size:14px;">
          Nous avons bien reçu votre demande de devis. Le statut actuel est <strong>IMPAYÉ</strong>.
          Cet e-mail est un accusé de réception et non un reçu de paiement.
        </p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Référence du devis :</strong> ${escapeHtml(payload.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>Forfait :</strong> ${escapeHtml(payload.estimate.packageName)}</p>
          <p style="margin:0 0 6px;"><strong>Premier paiement total :</strong> ${formatInr(payload.estimate.firstPaymentTotalInr)}</p>
          <p style="margin:0 0 6px;"><strong>Mensualité récurrente :</strong> ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mois</p>
          <p style="margin:0;"><strong>Budget publicitaire Meta (séparé) :</strong> ${formatInr(payload.estimate.adBudgetInr)}/mois</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <thead>
            <tr style="background:#faf9fe;">
              <th style="padding:10px;text-align:left;border-bottom:1px solid #e6e4f0;">Option</th>
              <th style="padding:10px;text-align:center;border-bottom:1px solid #e6e4f0;">Qté</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Prix unitaire</th>
              <th style="padding:10px;text-align:right;border-bottom:1px solid #e6e4f0;">Sous-total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <p style="margin:0 0 16px;font-size:13px;color:#4a4958;">
          Prochaine étape : notre équipe va étudier votre périmètre et envoyer les instructions de paiement officielles à ${escapeHtml(payload.email)}.
        </p>
        <a href="${escapeHtml(pdfUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;margin-right:8px;">
          Télécharger le devis PDF
        </a>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;border:1px solid #d1cce6;color:#111018;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          Ouvrir dans l'Espace Client
        </a>
      </div>
    </div>
  `
    : `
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
  const clientText = isFr
    ? `Bonjour ${payload.fullName},\n\nNous avons bien reçu votre demande de devis (${payload.quoteRef}). Statut : IMPAYÉ.\nCeci est un accusé de réception, pas un reçu de paiement.\nForfait : ${payload.estimate.packageName}\nPremier paiement : ${formatInr(payload.estimate.firstPaymentTotalInr)}\nMensualité : ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mois\nTélécharger le PDF : ${pdfUrl}\nEspace Client : ${portalUrl}`
    : `Hi ${payload.fullName},\n\nWe received your quotation request (${payload.quoteRef}). Status: UNPAID.\nThis is an acknowledgement, not a payment receipt.\nPackage: ${payload.estimate.packageName}\nFirst Payment: ${formatInr(payload.estimate.firstPaymentTotalInr)}\nRecurring Monthly: ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/mo\nDownload PDF: ${pdfUrl}\nView in Portal: ${portalUrl}`;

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
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const portalUrl = `${siteUrl}/portal/requests/${params.quotationId}`;
  const managerEmail = getManagerEmail();
  const isFr = params.lang === "fr";
  const subject = isFr
    ? `Instructions de paiement STARKVEN — ${params.quoteRef}`
    : `STARKVEN Payment Instructions — ${params.quoteRef}`;

  const html = isFr
    ? `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies</p>
        <h1 style="margin:6px 0 0;font-size:20px;">Instructions de paiement — ${escapeHtml(params.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Bonjour ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 16px;">Veuillez trouver ci-dessous les instructions de paiement vérifiées pour votre devis <strong>${escapeHtml(params.quoteRef)}</strong> :</p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Montant dû :</strong> ${formatInr(params.amountPayableInr)}</p>
          <p style="margin:0 0 6px;"><strong>Moyen de paiement :</strong> ${escapeHtml(params.method)}</p>
          ${params.deadline ? `<p style="margin:0 0 6px;"><strong>Échéance :</strong> ${escapeHtml(params.deadline)}</p>` : ""}
          <p style="margin:8px 0 0;white-space:pre-line;"><strong>Instructions :</strong><br/>${escapeHtml(params.instructions)}</p>
        </div>
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">
          <strong>Important :</strong> Le paiement n'est pas encore confirmé. Après règlement, répondez à ${escapeHtml(managerEmail)} avec votre référence de transaction pour validation et émission du reçu acquitté.
        </p>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          Voir le devis dans l'Espace Client
        </a>
      </div>
    </div>
  `
    : `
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

  const text = isFr
    ? `Bonjour ${params.customerName},\n\nInstructions de paiement pour ${params.quoteRef} :\nMontant dû : ${formatInr(params.amountPayableInr)}\nMéthode : ${params.method}\n${params.deadline ? `Échéance : ${params.deadline}\n` : ""}Instructions :\n${params.instructions}\n\nNote : Le paiement n'est confirmé qu'après vérification par STARKVEN.\nEspace Client : ${portalUrl}`
    : `Hi ${params.customerName},\n\nPayment instructions for ${params.quoteRef}:\nAmount Payable: ${formatInr(params.amountPayableInr)}\nMethod: ${params.method}\n${params.deadline ? `Deadline: ${params.deadline}\n` : ""}Instructions:\n${params.instructions}\n\nNote: Payment is not yet confirmed until verified by STARKVEN.\nPortal: ${portalUrl}`;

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
  isResendCopy?: boolean;
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const receiptPdfUrl = `${siteUrl}/api/portal/invoices/${params.invoiceId}/pdf`;
  const portalUrl = `${siteUrl}/portal/invoices/${params.invoiceId}`;
  const managerEmail = getManagerEmail();
  const isFr = params.lang === "fr";
  const isCopy = Boolean(params.isResendCopy);

  const subject = isFr
    ? isCopy
      ? `STARKVEN Copie du reçu acquitté — ID ${params.billingId} (${params.quoteRef})`
      : `STARKVEN Paiement confirmé — ID ${params.billingId} (${params.quoteRef})`
    : isCopy
      ? `STARKVEN Copy of Verified Paid Receipt — Billing ID ${params.billingId} (${params.quoteRef})`
      : `STARKVEN Payment Confirmed — Billing ID ${params.billingId} (${params.quoteRef})`;

  const html = isFr
    ? `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies — ${isCopy ? "Copie du reçu officiel" : "Reçu officiel"}</p>
        <h1 style="margin:6px 0 0;font-size:20px;">${isCopy ? "Copie du reçu de paiement vérifié" : "Paiement confirmé"} — ID ${escapeHtml(params.billingId)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Bonjour ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 16px;">${
          isCopy
            ? `Voici une copie de votre reçu officiel pour le paiement déjà vérifié le ${escapeHtml(params.paymentDate)}. Aucun nouveau paiement n'a été débité.`
            : "Votre paiement a été vérifié et confirmé par STARKVEN Technologies."
        }</p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>ID de facturation unique :</strong> <span style="font-family:monospace;font-size:15px;">${escapeHtml(params.billingId)}</span></p>
          <p style="margin:0 0 6px;"><strong>Référence devis :</strong> ${escapeHtml(params.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>Montant reçu :</strong> ${formatInr(params.amountReceivedInr)}</p>
          <p style="margin:0 0 6px;"><strong>Date de paiement :</strong> ${escapeHtml(params.paymentDate)}</p>
          <p style="margin:0 0 6px;"><strong>Moyen de paiement :</strong> ${escapeHtml(params.paymentMethod)}</p>
          ${params.paymentReference ? `<p style="margin:0 0 6px;"><strong>Référence :</strong> ${escapeHtml(params.paymentReference)}</p>` : ""}
          <p style="margin:0;"><strong>Mensualité récurrente suivante :</strong> ${formatInr(params.recurringMonthlyInr)}/mois</p>
        </div>
        <a href="${escapeHtml(receiptPdfUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;margin-right:8px;">
          Télécharger le reçu PDF
        </a>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;border:1px solid #d1cce6;color:#111018;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          Ouvrir dans l'Espace Client
        </a>
      </div>
    </div>
  `
    : `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Technologies — ${isCopy ? "Copy of Official Receipt" : "Official Receipt"}</p>
        <h1 style="margin:6px 0 0;font-size:20px;">${isCopy ? "Verified Paid Receipt Copy" : "Payment Confirmed"} — Billing ID ${escapeHtml(params.billingId)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 16px;">${
          isCopy
            ? `This is a requested copy of your previously confirmed payment receipt recorded on ${escapeHtml(params.paymentDate)}. No new payment was processed.`
            : "Your payment has been manually verified and confirmed by STARKVEN Technologies."
        }</p>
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

  const text = isFr
    ? `Bonjour ${params.customerName},\n\n${isCopy ? "Copie du reçu acquitté (paiement déjà confirmé)" : "Paiement confirmé !"}\nID Facturation : ${params.billingId}\nRéf devis : ${params.quoteRef}\nMontant : ${formatInr(params.amountReceivedInr)}\nDate : ${params.paymentDate}\nMéthode : ${params.paymentMethod}\nReçu PDF : ${receiptPdfUrl}\nEspace Client : ${portalUrl}`
    : `Hi ${params.customerName},\n\n${isCopy ? "Copy of your previously confirmed payment receipt (no new charge)" : "Payment confirmed!"}\nBilling ID: ${params.billingId}\nQuotation Ref: ${params.quoteRef}\nAmount Received: ${formatInr(params.amountReceivedInr)}\nDate: ${params.paymentDate}\nMethod: ${params.paymentMethod}\nDownload Paid Receipt: ${receiptPdfUrl}\nPortal: ${portalUrl}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: isCopy ? "paid_receipt_resend" : "paid_receipt",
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
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const managerEmail = getManagerEmail();
  const isFr = params.lang === "fr";
  const subject = isFr
    ? `Mise à jour du devis STARKVEN (${params.quoteRef}) — Annulé`
    : `STARKVEN Quotation Update (${params.quoteRef}) — Cancelled`;
  const html = isFr
    ? `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;">
        <h1 style="margin:0;font-size:18px;">Devis annulé — ${escapeHtml(params.quoteRef)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Bonjour ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 12px;">Votre devis <strong>${escapeHtml(params.quoteRef)}</strong> a été annulé.</p>
        <p style="margin:0 0 16px;"><strong>Motif :</strong> ${escapeHtml(params.reason)}</p>
        <p style="margin:0;font-size:12px;color:#4a4958;">Questions ? Contactez ${escapeHtml(managerEmail)}.</p>
      </div>
    </div>
  `
    : `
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
  const text = isFr
    ? `Bonjour ${params.customerName},\n\nVotre devis ${params.quoteRef} a été annulé.\nMotif : ${params.reason}\nContact : ${managerEmail}`
    : `Hi ${params.customerName},\n\nYour quotation ${params.quoteRef} has been cancelled.\nReason: ${params.reason}\nContact: ${managerEmail}`;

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

export async function sendContactEnquiryEmails(params: {
  enquiryId: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  estimatedBudget: string;
  packageInterested?: string;
  message: string;
  lang?: SupportedLanguage;
  supabase?: SupabaseClient | null;
}): Promise<{ manager: EmailSendOutcome; customer: EmailSendOutcome }> {
  const managerEmail = getManagerEmail();
  const siteUrl = getSiteUrl();
  const isFr = params.lang === "fr";

  const managerSubject = `[New Enquiry] ${params.fullName} — ${params.service}`;
  const managerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      <div style="background:#111018;color:#ffffff;padding:18px 24px;border-radius:12px 12px 0 0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#c4b5fd;">STARKVEN Lead Alert</p>
        <h1 style="margin:6px 0 0;font-size:18px;">New Contact Enquiry: ${escapeHtml(params.fullName)}</h1>
      </div>
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;font-size:13px;">
        <p><strong>Business:</strong> ${escapeHtml(params.businessName || "N/A")}</p>
        <p><strong>Email:</strong> ${escapeHtml(params.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(params.phone)}</p>
        <p><strong>Service:</strong> ${escapeHtml(params.service)}</p>
        <p><strong>Estimated Budget:</strong> ${escapeHtml(params.estimatedBudget || "N/A")}</p>
        <p><strong>Package Interest:</strong> ${escapeHtml(params.packageInterested || "Not decided")}</p>
        <p style="white-space:pre-line;"><strong>Message:</strong><br/>${escapeHtml(params.message)}</p>
        <p style="margin-top:16px;"><a href="${escapeHtml(`${siteUrl}/admin/leads`)}">Open Leads in Admin Dashboard</a></p>
      </div>
    </div>
  `;
  const managerText = `New Enquiry from ${params.fullName} (${params.email})\nBusiness: ${params.businessName}\nPhone: ${params.phone}\nService: ${params.service}\nBudget: ${params.estimatedBudget}\nPackage: ${params.packageInterested || "Not decided"}\nMessage: ${params.message}\nAdmin: ${siteUrl}/admin/leads`;

  const custSubject = isFr
    ? "STARKVEN Technologies — Demande reçue"
    : "STARKVEN Technologies — Enquiry Received";
  const custHtml = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111018;line-height:1.5;"><p>Bonjour ${escapeHtml(params.fullName)},</p><p>Merci d'avoir contacté STARKVEN Technologies au sujet de <strong>${escapeHtml(params.service)}</strong>. Notre équipe vous répondra sous un jour ouvré.</p></div>`
    : `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111018;line-height:1.5;"><p>Hi ${escapeHtml(params.fullName)},</p><p>Thank you for contacting STARKVEN Technologies regarding <strong>${escapeHtml(params.service)}</strong>. Our team will review your enquiry and reply shortly.</p></div>`;
  const custText = isFr
    ? `Bonjour ${params.fullName}, merci d'avoir contacté STARKVEN Technologies concernant ${params.service}. Notre équipe vous répondra prochainement.`
    : `Hi ${params.fullName}, thank you for contacting STARKVEN Technologies regarding ${params.service}. Our team will follow up shortly.`;

  const [manager, customer] = await Promise.all([
    sendViaResend({
      to: managerEmail,
      emailType: "manager_new_enquiry",
      subject: managerSubject,
      html: managerHtml,
      text: managerText,
      replyTo: params.email,
      supabase: params.supabase,
    }),
    sendViaResend({
      to: params.email,
      emailType: "client_enquiry_acknowledgement",
      subject: custSubject,
      html: custHtml,
      text: custText,
      replyTo: managerEmail,
      supabase: params.supabase,
    }),
  ]);
  return { manager, customer };
}

export async function sendProjectMilestoneNotificationEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId?: string | null;
  projectId: string;
  projectRef: string;
  milestoneTitle: string;
  statusLabel: string;
  updateSummary: string;
  customerName: string;
  customerEmail: string;
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const isFr = params.lang === "fr";
  const projectUrl = `${siteUrl}/portal/milestones`;
  const subject = isFr
    ? `Mise à jour de jalon (${params.projectRef}) — ${params.milestoneTitle}`
    : `Project Milestone Update (${params.projectRef}) — ${params.milestoneTitle}`;
  const html = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;"><p>Bonjour ${escapeHtml(params.customerName)},</p><p>Le jalon <strong>${escapeHtml(params.milestoneTitle)}</strong> de votre projet <strong>${escapeHtml(params.projectRef)}</strong> est passé au statut <strong>${escapeHtml(params.statusLabel)}</strong>.</p>${params.updateSummary ? `<p>${escapeHtml(params.updateSummary)}</p>` : ""}<p><a href="${escapeHtml(projectUrl)}">Voir les jalons dans l'Espace Client</a></p></div>`
    : `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;"><p>Hi ${escapeHtml(params.customerName)},</p><p>Milestone <strong>${escapeHtml(params.milestoneTitle)}</strong> for project <strong>${escapeHtml(params.projectRef)}</strong> is now marked as <strong>${escapeHtml(params.statusLabel)}</strong>.</p>${params.updateSummary ? `<p>${escapeHtml(params.updateSummary)}</p>` : ""}<p><a href="${escapeHtml(projectUrl)}">View Milestones in Client Portal</a></p></div>`;
  const text = isFr
    ? `Bonjour ${params.customerName}, le jalon "${params.milestoneTitle}" (${params.projectRef}) est maintenant : ${params.statusLabel}. ${params.updateSummary}\n${projectUrl}`
    : `Hi ${params.customerName}, milestone "${params.milestoneTitle}" (${params.projectRef}) status: ${params.statusLabel}. ${params.updateSummary}\n${projectUrl}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "project_milestone_update",
    subject,
    html,
    text,
    replyTo: getManagerEmail(),
    supabase: params.supabase,
    quotationId: params.quotationId ?? null,
  });
}
