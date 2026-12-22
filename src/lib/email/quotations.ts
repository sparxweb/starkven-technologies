import type { SupabaseClient } from "@supabase/supabase-js";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import type { ProjectEstimateResult } from "@/config/configurator";
import type { SupportedLanguage } from "@/config/locale";
import { dispatchTransactionalEmail } from "@/lib/email/provider";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { maskPaymentReference } from "@/lib/payments/state-machine";
import { sanitizeHttpUrl } from "@/lib/payments/validation";

export { sanitizeHttpUrl };

export interface EmailAttachment {
  filename: string;
  content: string;
  content_id?: string;
  content_type?: string;
}

export interface StructuredPaymentDetails {
  upiId?: string | null;
  upiPayeeName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankIfscCode?: string | null;
  bankName?: string | null;
  bankBranch?: string | null;
  paymentLinkUrl?: string | null;
  referenceNote?: string | null;
}

export interface EmailSendOutcome {
  recipient: string;
  emailType: string;
  subject: string;
  status: "sent" | "failed" | "skipped_unconfigured";
  providerMessageId: string | null;
  error: string | null;
  errorCode?: string | null;
  retryable?: boolean;
  diagnosticsCode?: string;
  loggedId?: string | null;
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
    const pref = data?.preferred_language;
    if (pref === "fr" || pref === "ar" || pref === "ur") {
      return pref;
    }
    return "en";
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

function renderBrandEmailHeader(params: {
  siteUrl: string;
  eyebrow: string;
  titleHtml: string;
  isRtl?: boolean;
}): string {
  const logoSrc = `${params.siteUrl}/brand/starkven-logo.png`;
  return `
      <div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;${params.isRtl ? "text-align:right;" : ""}">
        <div style="display:inline-block;background:#ffffff;border-radius:8px;padding:6px 10px;margin-bottom:10px;">
          <img src="${escapeHtml(logoSrc)}" alt="STARKVEN Technologies" width="138" height="46" style="display:block;height:auto;max-width:138px;border:0;" />
        </div>
        <p style="margin:0;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c4b5fd;">${params.eyebrow}</p>
        <h1 style="margin:6px 0 0;font-size:20px;color:#ffffff;">${params.titleHtml}</h1>
      </div>`;
}

function renderItemsRowsHtml(
  estimate: ProjectEstimateResult,
  savedItems?: SavedQuotationItemEmailRow[],
  lang: SupportedLanguage = "en"
): string {
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const emptyText = isFr
    ? "Aucune option supplémentaire sélectionnée."
    : isAr
      ? "لم يتم اختيار إضافات إضافية."
      : isUr
        ? "کوئی اضافی ایڈ آن منتخب نہیں کیا گیا۔"
        : "No additional add-ons selected.";
  const customUnitText = isFr ? "Devis sur mesure" : isAr ? "عرض مخصص" : isUr ? "کسٹم کوٹ" : "Custom quotation";
  const asQuotedText = isFr ? "Sur devis" : isAr ? "حسب العرض" : isUr ? "کوٹ کے مطابق" : "As quoted";
  const moSuffix = isFr ? "/mois" : isAr ? "/شهر" : isUr ? "/ماہ" : "/mo";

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
    return `<tr><td colspan="4" style="padding:10px;border-bottom:1px solid #e6e4f0;color:#4a4958;">${escapeHtml(emptyText)}</td></tr>`;
  }

  return rows
    .map((item) => {
      const unitLabel = item.isCustom
        ? customUnitText
        : `${formatInr(item.unitPriceInr)}${item.billingType === "monthly" ? moSuffix : ""}`;
      const totalLabel = item.isCustom
        ? asQuotedText
        : `${formatInr(item.lineTotalInr)}${item.billingType === "monthly" ? moSuffix : ""}`;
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
  attachments?: EmailAttachment[];
  supabase?: SupabaseClient | null;
  quotationId?: string | null;
  customerId?: string | null;
  idempotencyKey?: string | null;
  isTest?: boolean;
}): Promise<EmailSendOutcome> {
  const dispatch = await dispatchTransactionalEmail({
    to: params.to,
    emailType: params.emailType,
    subject: params.subject,
    html: params.html,
    text: params.text,
    replyTo: params.replyTo,
    attachments: params.attachments,
    idempotencyKey: params.idempotencyKey,
    isTest: params.isTest,
  });

  const outcome: EmailSendOutcome = {
    recipient: dispatch.recipient,
    emailType: dispatch.emailType,
    subject: dispatch.subject,
    status: dispatch.status,
    providerMessageId: dispatch.providerMessageId,
    error: dispatch.error,
    errorCode: dispatch.errorCode,
    retryable: dispatch.retryable,
    diagnosticsCode: dispatch.diagnosticsCode,
    loggedId: null,
  };

  const dbClient = params.supabase ?? createSupabaseAdminClient();
  if (dbClient) {
    const nowIso = new Date().toISOString();
    try {
      const insertPayload: Record<string, unknown> = {
        quotation_id: params.quotationId ?? null,
        customer_id: params.customerId ?? null,
        recipient_email: outcome.recipient.toLowerCase(),
        email_type: outcome.emailType,
        subject: outcome.subject,
        status: outcome.status,
        provider_message_id: outcome.providerMessageId,
        error_message: outcome.error,
        sender_email: dispatch.senderEmail,
        reply_to_email: dispatch.replyToEmail,
        error_code: outcome.errorCode ?? null,
        last_attempt_at: nowIso,
        idempotency_key: params.idempotencyKey?.trim() || null,
        is_test: Boolean(params.isTest),
        attempt_history_json: [
          {
            attempt: 1,
            at: nowIso,
            status: outcome.status,
            provider: dispatch.provider,
            mode: dispatch.mode,
            errorCode: outcome.errorCode ?? null,
            error: outcome.error ?? null,
          },
        ],
      };

      if (typeof dbClient.from === "function") {
        const { data: inserted, error: insErr } = await dbClient
          .from("email_delivery_logs")
          .insert(insertPayload)
          .select("id")
          .maybeSingle();

        if (!insErr && inserted?.id) {
          outcome.loggedId = inserted.id as string;
        } else if (
          insErr &&
          params.quotationId &&
          typeof dbClient.rpc === "function"
        ) {
          // Fallback for pre-012 databases where extended log columns do not exist yet
          const { data: rpcId } = await dbClient.rpc("log_email_delivery_event", {
            p_quotation_id: params.quotationId,
            p_recipient_email: outcome.recipient,
            p_email_type: outcome.emailType,
            p_subject: outcome.subject,
            p_status: outcome.status,
            p_provider_message_id: outcome.providerMessageId,
            p_error_message: outcome.error,
          });
          if (typeof rpcId === "string") {
            outcome.loggedId = rpcId;
          }
        }
      } else if (params.quotationId && typeof dbClient.rpc === "function") {
        const { data: rpcId } = await dbClient.rpc("log_email_delivery_event", {
          p_quotation_id: params.quotationId,
          p_recipient_email: outcome.recipient,
          p_email_type: outcome.emailType,
          p_subject: outcome.subject,
          p_status: outcome.status,
          p_provider_message_id: outcome.providerMessageId,
          p_error_message: outcome.error,
        });
        if (typeof rpcId === "string") {
          outcome.loggedId = rpcId;
        }
      }
    } catch {
      // Do not fail primary flow if log table or RPC is unavailable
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
  const itemsHtml = renderItemsRowsHtml(payload.estimate, payload.savedItems, payload.lang || "en");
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
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies — Manager Alert",
        titleHtml: `New Unpaid Quotation Request: ${escapeHtml(payload.quoteRef)}`,
      })}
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

  const lang = payload.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const isRtl = isAr || isUr;

  const clientSubject = isFr
    ? `STARKVEN Technologies — Demande de devis reçue [${payload.quoteRef}]`
    : isAr
      ? `STARKVEN Technologies — تم استلام طلب العرض [${payload.quoteRef}]`
      : isUr
        ? `STARKVEN Technologies — کوٹیشن کی درخواست موصول ہوئی [${payload.quoteRef}]`
        : `STARKVEN Technologies — Quotation Received [${payload.quoteRef}]`;
  const clientHtml = isRtl
    ? `
    <div dir="rtl" style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies",
        titleHtml: isAr
          ? `تم استلام طلب عرض السعر — ${escapeHtml(payload.quoteRef)}`
          : `کوٹیشن کی درخواست موصول ہوگئی — ${escapeHtml(payload.quoteRef)}`,
        isRtl: true,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 14px;font-size:14px;">${isAr ? "مرحباً" : "السلام علیکم"} ${escapeHtml(payload.fullName)}،</p>
        <p style="margin:0 0 16px;font-size:14px;">
          ${isAr
            ? "استلمنا طلب عرض السعر الخاص بك. الحالة الحالية هي <strong>غير مدفوع</strong>. هذا البريد إشعار باستلام الطلب فقط وليس إيصال دفع."
            : "ہم نے آپ کی کوٹیشن کی درخواست وصول کرلی ہے۔ موجودہ حیثیت <strong>غیر ادا شدہ</strong> ہے۔ یہ صرف موصولی اطلاع ہے، ادائیگی کی رسید نہیں۔"}
        </p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>${isAr ? "مرجع العرض :" : "کوٹیشن حوالہ :"}</strong> ${escapeHtml(payload.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>${isAr ? "الباقة :" : "پیکج :"}</strong> ${escapeHtml(payload.estimate.packageName)}</p>
          <p style="margin:0 0 6px;"><strong>${isAr ? "إجمالي الدفعة الأولى :" : "پہلی ادائیگی :"}</strong> ${formatInr(payload.estimate.firstPaymentTotalInr)}</p>
          <p style="margin:0;"><strong>${isAr ? "الاشتراك الشهري المتكرر :" : "ماہانہ فیس :"}</strong> ${formatInr(payload.estimate.recurringMonthlyTotalInr)}/${isAr ? "شهر" : "ماہ"}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;">
          <tbody>${itemsHtml}</tbody>
        </table>
        <a href="${escapeHtml(pdfUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;margin-left:8px;">
          ${isAr ? "تحميل ملف العرض PDF" : "کوٹیشن PDF ڈاؤن لوڈ کریں"}
        </a>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;border:1px solid #d1cce6;color:#111018;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          ${isAr ? "عرض في البوابة" : "پورٹل میں دیکھیں"}
        </a>
      </div>
    </div>
  `
    : isFr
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
    : isAr
      ? `مرحباً ${payload.fullName}،\n\nتم استلام طلب عرض السعر (${payload.quoteRef}). الحالة: غير مدفوع.\nالباقة: ${payload.estimate.packageName}\nالدفعة الأولى: ${formatInr(payload.estimate.firstPaymentTotalInr)}\nتحميل PDF: ${pdfUrl}\nالبوابة: ${portalUrl}`
      : isUr
        ? `السلام علیکم ${payload.fullName}،\n\nآپ کی کوٹیشن درخواست (${payload.quoteRef}) موصول ہوگئی ہے۔ حیثیت: غیر ادا شدہ۔\nپیکج: ${payload.estimate.packageName}\nپہلی ادائیگی: ${formatInr(payload.estimate.firstPaymentTotalInr)}\nPDF ڈاؤن لوڈ: ${pdfUrl}\nپورٹل: ${portalUrl}`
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
      customerId: payload.customerId ?? null,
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
      customerId: payload.customerId ?? null,
    }),
  ]);

  return { manager, client };
}

export function renderPaymentInstructionsEmailContent(params: {
  quotationId: string;
  quoteRef: string;
  customerName: string;
  businessName?: string | null;
  packageName?: string;
  setupFeeInr?: number;
  selectedServices?: Array<{ service_name: string; billing_type?: string; quantity?: number; line_total_inr?: number }>;
  amountPayableInr: number;
  recurringMonthlyInr?: number;
  method: string;
  instructions: string;
  deadline?: string | null;
  details?: StructuredPaymentDetails | null;
  qrImageSrc?: string | null;
  qrLabel?: string | null;
  lang?: SupportedLanguage;
}): { subject: string; html: string; text: string } {
  const siteUrl = getSiteUrl();
  const portalUrl = `${siteUrl}/portal/requests/${params.quotationId}`;
  const managerEmail = getManagerEmail();
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const isRtl = isAr || isUr;
  const dirAttr = isRtl ? ' dir="rtl"' : "";
  const subject = isFr
    ? `Instructions de paiement STARKVEN — ${params.quoteRef}`
    : isAr
      ? `تعليمات الدفع من STARKVEN — ${params.quoteRef}`
      : isUr
        ? `STARKVEN ادائیگی کی ہدایات — ${params.quoteRef}`
        : `STARKVEN Payment Instructions — ${params.quoteRef}`;

  const d = params.details || {};
  const structuredRowsHtml: string[] = [];
  const structuredRowsText: string[] = [];

  if (d.upiId) {
    const label = isFr ? "Identifiant UPI :" : isAr ? "معرّف UPI :" : isUr ? "UPI ID :" : "UPI ID:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> <span style="font-family:monospace;background:#f3f0ff;padding:2px 6px;border-radius:4px;">${escapeHtml(d.upiId)}</span></p>`
    );
    structuredRowsText.push(`${label} ${d.upiId}`);
  }
  if (d.upiPayeeName) {
    const label = isFr ? "Bénéficiaire :" : isAr ? "اسم المستفيد :" : isUr ? "وصول کنندہ :" : "Payee Name:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> ${escapeHtml(d.upiPayeeName)}</p>`
    );
    structuredRowsText.push(`${label} ${d.upiPayeeName}`);
  }
  if (d.bankAccountName) {
    const label = isFr ? "Titulaire du compte :" : isAr ? "صاحب الحساب :" : isUr ? "اکاؤنٹ ہولڈر :" : "Account Holder:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> ${escapeHtml(d.bankAccountName)}</p>`
    );
    structuredRowsText.push(`${label} ${d.bankAccountName}`);
  }
  if (d.bankAccountNumber) {
    const label = isFr ? "Numéro de compte :" : isAr ? "رقم الحساب :" : isUr ? "اکاؤنٹ نمبر :" : "Account Number:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> <span style="font-family:monospace;">${escapeHtml(d.bankAccountNumber)}</span></p>`
    );
    structuredRowsText.push(`${label} ${d.bankAccountNumber}`);
  }
  if (d.bankIfscCode) {
    const ifscLabel = isFr
      ? "Code IFSC / Routage :"
      : isAr
        ? "رمز IFSC / التوجيه :"
        : isUr
          ? "IFSC / روٹنگ کوڈ :"
          : "IFSC / Routing:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${ifscLabel}</strong> <span style="font-family:monospace;">${escapeHtml(d.bankIfscCode)}</span></p>`
    );
    structuredRowsText.push(`${ifscLabel} ${d.bankIfscCode}`);
  }
  if (d.bankName) {
    const label = isFr ? "Banque :" : isAr ? "البنك :" : isUr ? "بینک :" : "Bank Name:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> ${escapeHtml(d.bankName)}${d.bankBranch ? ` (${escapeHtml(d.bankBranch)})` : ""}</p>`
    );
    structuredRowsText.push(
      `${label} ${d.bankName}${d.bankBranch ? ` (${d.bankBranch})` : ""}`
    );
  }
  const safePaymentLink = sanitizeHttpUrl(d.paymentLinkUrl);
  if (safePaymentLink) {
    const label = isFr ? "Lien de paiement :" : isAr ? "رابط الدفع :" : isUr ? "ادائیگی کا لنک :" : "Payment Link:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> <a href="${escapeHtml(safePaymentLink)}" style="color:#6d28d9;">${escapeHtml(safePaymentLink)}</a></p>`
    );
    structuredRowsText.push(`${label} ${safePaymentLink}`);
  }
  if (d.referenceNote) {
    const label = isFr ? "Référence à indiquer :" : isAr ? "مرجع التحويل المقترح :" : isUr ? "تجویز کردہ حوالہ :" : "Suggested Payment Note:";
    structuredRowsHtml.push(
      `<p style="margin:0 0 6px;"><strong>${label}</strong> ${escapeHtml(d.referenceNote)}</p>`
    );
    structuredRowsText.push(`${label} ${d.referenceNote}`);
  }

  const qrTitle = isFr
    ? "Scanner le QR Code UPI"
    : isAr
      ? "امسح رمز QR للدفع عبر UPI"
      : isUr
        ? "آفیشل UPI QR کوڈ اسکین کریں"
        : "Scan Official UPI QR Code";

  const qrSectionHtml = params.qrImageSrc
    ? `
      <div style="margin:16px 0;padding:16px;background:#ffffff;border:1px solid #d9d4ee;border-radius:10px;text-align:center;">
        <p style="margin:0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#6d28d9;">
          ${qrTitle}
        </p>
        <img src="${escapeHtml(params.qrImageSrc)}" alt="STARKVEN UPI QR Code" style="width:190px;height:190px;object-fit:contain;border-radius:8px;border:1px solid #e6e4f0;display:block;margin:0 auto 8px;" />
        ${params.qrLabel ? `<p style="margin:0;font-size:12px;color:#4a4958;">${escapeHtml(params.qrLabel)}</p>` : ""}
      </div>
    `
    : "";

  const setupLine =
    typeof params.setupFeeInr === "number" && params.setupFeeInr > 0
      ? isFr
        ? `<p style="margin:0 0 6px;"><strong>Frais de mise en place initiaux :</strong> ${formatInr(params.setupFeeInr)}</p>`
        : isAr
          ? `<p style="margin:0 0 6px;"><strong>رسوم الإعداد لمرة واحدة :</strong> ${formatInr(params.setupFeeInr)}</p>`
          : isUr
            ? `<p style="margin:0 0 6px;"><strong>یک وقتی سیٹ اپ فیس :</strong> ${formatInr(params.setupFeeInr)}</p>`
            : `<p style="margin:0 0 6px;"><strong>One-Time Setup &amp; Onboarding Fee:</strong> ${formatInr(params.setupFeeInr)}</p>`
      : "";

  const servicesList = (params.selectedServices ?? []).filter((s) => s.service_name);
  const servicesHeading = isFr
    ? "Services inclus :"
    : isAr
      ? "الخدمات المختارة :"
      : isUr
        ? "منتخب خدمات :"
        : "Selected Services:";
  const servicesHtml =
    servicesList.length > 0
      ? `<div style="margin:8px 0 6px;"><strong>${servicesHeading}</strong><ul style="margin:4px 0 0;padding-left:18px;font-size:12px;color:#4a4958;">${servicesList
          .slice(0, 12)
          .map(
            (s) =>
              `<li>${escapeHtml(s.service_name)}${s.quantity && s.quantity > 1 ? ` × ${s.quantity}` : ""}${typeof s.line_total_inr === "number" && s.line_total_inr > 0 ? ` — ${formatInr(s.line_total_inr)}` : ""}</li>`
          )
          .join("")}</ul></div>`
      : "";

  const servicesText =
    servicesList.length > 0
      ? `\n${servicesHeading} ${servicesList.map((s) => s.service_name).join(", ")}`
      : "";

  const clientGreetingMeta = params.businessName ? ` (${params.businessName})` : "";

  const recurringLine =
    typeof params.recurringMonthlyInr === "number" && params.recurringMonthlyInr > 0
      ? isFr
        ? `<p style="margin:0 0 6px;"><strong>Mensualité récurrente ultérieure :</strong> ${formatInr(params.recurringMonthlyInr)}/mois (facturée séparément)</p>`
        : isAr
          ? `<p style="margin:0 0 6px;"><strong>الاشتراك الشهري المتكرر لاحقاً :</strong> ${formatInr(params.recurringMonthlyInr)}/شهر (يُفوتر بشكل منفصل)</p>`
          : isUr
            ? `<p style="margin:0 0 6px;"><strong>آئندہ ماہانہ فیس :</strong> ${formatInr(params.recurringMonthlyInr)}/ماہ (الگ بلنگ)</p>`
            : `<p style="margin:0 0 6px;"><strong>Future Recurring Monthly Plan:</strong> ${formatInr(params.recurringMonthlyInr)}/mo (billed separately after setup)</p>`
      : "";

  const html = isRtl
    ? `
    <div${dirAttr} style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.65;word-break:break-word;text-align:right;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies",
        titleHtml: isAr
          ? `تعليمات الدفع — ${escapeHtml(params.quoteRef)}`
          : `ادائیگی کی ہدایات — ${escapeHtml(params.quoteRef)}`,
        isRtl: true,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">${isAr ? "مرحباً" : "السلام علیکم"} ${escapeHtml(params.customerName)}${params.businessName ? ` (${escapeHtml(params.businessName)})` : ""}،</p>
        <p style="margin:0 0 16px;">${
          isAr
            ? `فيما يلي تعليمات الدفع الموثقة لعرض السعر <strong>${escapeHtml(params.quoteRef)}</strong>${params.packageName ? ` (${escapeHtml(params.packageName)})` : ""}.`
            : `آپ کی کوٹیشن <strong>${escapeHtml(params.quoteRef)}</strong>${params.packageName ? ` (${escapeHtml(params.packageName)})` : ""} کے لیے تصدیق شدہ ادائیگی کی ہدایات درج ذیل ہیں۔`
        }</p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>${isAr ? "المبلغ الإجمالي المستحق الآن :" : "واجب الادا کل رقم :"}</strong> <span style="font-size:16px;font-weight:700;color:#6d28d9;">${formatInr(params.amountPayableInr)}</span></p>
          ${setupLine}
          ${recurringLine}
          ${servicesHtml}
          <p style="margin:0 0 6px;"><strong>${isAr ? "طريقة الدفع :" : "ادائیگی کا طریقہ :"}</strong> ${escapeHtml(params.method)}</p>
          ${params.deadline ? `<p style="margin:0 0 6px;"><strong>${isAr ? "تاريخ الاستحقاق :" : "آخری تاریخ :"}</strong> ${escapeHtml(params.deadline)}</p>` : ""}
          ${structuredRowsHtml.join("")}
          <p style="margin:10px 0 0;white-space:pre-line;"><strong>${isAr ? "التعليمات :" : "ہدایات :"}</strong><br/>${escapeHtml(params.instructions)}</p>
        </div>
        ${qrSectionHtml}
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">
          ${
            isAr
              ? `<strong>ملاحظة أمنية :</strong> لا يُؤكد الدفع إلا بعد التحقق اليدوي في حساب STARKVEN. لا نطلب أبداً رمز UPI PIN أو OTP أو كلمات مرور بنكية. بعد التحويل، أدخل رقم UTR في البوابة. للدعم: ${escapeHtml(managerEmail)}.`
              : `<strong>سیکیورٹی نوٹس :</strong> STARKVEN کے بزنس اکاؤنٹ میں تصدیق کے بعد ہی ادائیگی مکمل مانی جائے گی۔ ہم کبھی UPI PIN، OTP یا بینک پاس ورڈ نہیں مانگتے۔ ادائیگی کے بعد پورٹل میں UTR جمع کرائیں۔ سپورٹ: ${escapeHtml(managerEmail)}۔`
          }
        </p>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;">
          ${isAr ? "إرسال مرجع الدفع في البوابة" : "پورٹل میں ادائیگی حوالہ جمع کرائیں"}
        </a>
      </div>
    </div>
  `
    : isFr
    ? `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;word-break:break-word;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies",
        titleHtml: `Instructions de paiement — ${escapeHtml(params.quoteRef)}`,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Bonjour ${escapeHtml(params.customerName)}${params.businessName ? ` (${escapeHtml(params.businessName)})` : ""},</p>
        <p style="margin:0 0 16px;">Voici les instructions de paiement officielles pour votre devis <strong>${escapeHtml(params.quoteRef)}</strong>${params.packageName ? ` (${escapeHtml(params.packageName)})` : ""}.</p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Montant total dû actuellement :</strong> <span style="font-size:16px;font-weight:700;color:#6d28d9;">${formatInr(params.amountPayableInr)}</span></p>
          ${setupLine}
          ${recurringLine}
          ${servicesHtml}
          <p style="margin:0 0 6px;"><strong>Moyen de paiement :</strong> ${escapeHtml(params.method)}</p>
          ${params.deadline ? `<p style="margin:0 0 6px;"><strong>Échéance :</strong> ${escapeHtml(params.deadline)}</p>` : ""}
          ${structuredRowsHtml.join("")}
          <p style="margin:10px 0 0;white-space:pre-line;"><strong>Instructions détaillées :</strong><br/>${escapeHtml(params.instructions)}</p>
        </div>
        ${qrSectionHtml}
        <div style="background:#f8f7fc;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:12px;margin-bottom:16px;">
          <p style="margin:0 0 6px;font-weight:700;">Comment finaliser votre paiement et étapes suivantes :</p>
          <ol style="margin:0;padding-left:18px;">
            <li>Effectuez le règlement exact de <strong>${formatInr(params.amountPayableInr)}</strong>.</li>
            <li>Conservez votre numéro de référence / UTR et une capture du reçu si souhaité.</li>
            <li>Ouvrez votre Espace Client et cliquez sur <strong>« J'ai effectué le paiement »</strong> pour transmettre votre UTR.</li>
            <li>Après vérification manuelle sur notre compte bancaire, STARKVEN émettra votre reçu officiel PDF (Billing ID) et activera les jalons de votre projet.</li>
          </ol>
        </div>
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">
          <strong>Sécurité & Confidentialité :</strong> STARKVEN ne vous demandera jamais votre code PIN UPI, OTP ou mot de passe bancaire. Support facturation : ${escapeHtml(managerEmail)}.
        </p>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;">
          Déclarer mon paiement dans l'Espace Client
        </a>
      </div>
    </div>
  `
    : `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;word-break:break-word;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies",
        titleHtml: `Payment Instructions — ${escapeHtml(params.quoteRef)}`,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)}${params.businessName ? ` (${escapeHtml(params.businessName)})` : ""},</p>
        <p style="margin:0 0 16px;">Please find the verified payment instructions for your quotation <strong>${escapeHtml(params.quoteRef)}</strong>${params.packageName ? ` (${escapeHtml(params.packageName)})` : ""}.</p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Total Amount Currently Due:</strong> <span style="font-size:16px;font-weight:700;color:#6d28d9;">${formatInr(params.amountPayableInr)}</span></p>
          ${setupLine}
          ${recurringLine}
          ${servicesHtml}
          <p style="margin:0 0 6px;"><strong>Payment Method:</strong> ${escapeHtml(params.method)}</p>
          ${params.deadline ? `<p style="margin:0 0 6px;"><strong>Payment Due Date:</strong> ${escapeHtml(params.deadline)}</p>` : ""}
          ${structuredRowsHtml.join("")}
          <p style="margin:10px 0 0;white-space:pre-line;"><strong>Instructions:</strong><br/>${escapeHtml(params.instructions)}</p>
        </div>
        ${qrSectionHtml}
        <div style="background:#f8f7fc;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:12px;margin-bottom:16px;">
          <p style="margin:0 0 6px;font-weight:700;">How to complete payment &amp; what happens after verification:</p>
          <ol style="margin:0;padding-left:18px;">
            <li>Send the exact due amount of <strong>${formatInr(params.amountPayableInr)}</strong> using the details above.</li>
            <li>Copy your <strong>UTR / Transaction Reference Number</strong> (never share your UPI PIN, OTP, or banking password).</li>
            <li>Open your Client Portal and click <strong>&ldquo;I Have Made the Payment&rdquo;</strong> to submit your transaction reference.</li>
            <li>Once STARKVEN verifies receipt on our business bank account, your Billing ID paid PDF receipt will unlock and project delivery milestones will activate.</li>
          </ol>
        </div>
        <p style="margin:0 0 16px;padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;font-size:12px;color:#92400e;">
          <strong>Important Security Notice:</strong> Payment is not confirmed until manually verified against our business account. STARKVEN never requests UPI PINs, OTPs, or banking passwords. Support contact: ${escapeHtml(managerEmail)}.
        </p>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;">
          Submit Payment Reference in Portal
        </a>
      </div>
    </div>
  `;

  const text = isFr
    ? `Bonjour ${params.customerName}${clientGreetingMeta},\n\nInstructions de paiement pour ${params.quoteRef}${params.packageName ? ` (${params.packageName})` : ""} :\nMontant dû : ${formatInr(params.amountPayableInr)}${typeof params.setupFeeInr === "number" && params.setupFeeInr > 0 ? `\nFrais initiaux : ${formatInr(params.setupFeeInr)}` : ""}${typeof params.recurringMonthlyInr === "number" && params.recurringMonthlyInr > 0 ? `\nMensualité récurrente : ${formatInr(params.recurringMonthlyInr)}/mois` : ""}${servicesText}\nMéthode : ${params.method}\n${params.deadline ? `Échéance : ${params.deadline}\n` : ""}${structuredRowsText.length > 0 ? `${structuredRowsText.join("\n")}\n` : ""}Instructions :\n${params.instructions}\n\nAprès vérification sur notre compte bancaire, votre reçu PDF acquitté et vos jalons de projet seront activés.\nSupport : ${managerEmail}\nNote : STARKVEN ne demande jamais de code PIN UPI ou OTP.\nEspace Client : ${portalUrl}`
    : isAr
      ? `مرحباً ${params.customerName}${clientGreetingMeta}،\n\nتعليمات الدفع لعرض السعر ${params.quoteRef}${params.packageName ? ` (${params.packageName})` : ""}:\nالمبلغ المستحق الآن: ${formatInr(params.amountPayableInr)}${typeof params.setupFeeInr === "number" && params.setupFeeInr > 0 ? `\nرسوم الإعداد: ${formatInr(params.setupFeeInr)}` : ""}${typeof params.recurringMonthlyInr === "number" && params.recurringMonthlyInr > 0 ? `\nالاشتراك الشهري: ${formatInr(params.recurringMonthlyInr)}/شهر` : ""}${servicesText}\nطريقة الدفع: ${params.method}\n${params.deadline ? `تاريخ الاستحقاق: ${params.deadline}\n` : ""}${structuredRowsText.length > 0 ? `${structuredRowsText.join("\n")}\n` : ""}التعليمات:\n${params.instructions}\n\nبعد التحقق اليدوي في حساب STARKVEN سيتم تفعيل الإيصال ومراحل المشروع.\nالدعم: ${managerEmail}\nلا تشارك رمز UPI PIN أو OTP أبداً.\nبوابة العميل: ${portalUrl}`
      : isUr
        ? `السلام علیکم ${params.customerName}${clientGreetingMeta}،\n\nکوٹیشن ${params.quoteRef}${params.packageName ? ` (${params.packageName})` : ""} کے لیے ادائیگی کی ہدایات:\nواجب الادا رقم: ${formatInr(params.amountPayableInr)}${typeof params.setupFeeInr === "number" && params.setupFeeInr > 0 ? `\nسیٹ اپ فیس: ${formatInr(params.setupFeeInr)}` : ""}${typeof params.recurringMonthlyInr === "number" && params.recurringMonthlyInr > 0 ? `\nماہانہ فیس: ${formatInr(params.recurringMonthlyInr)}/ماہ` : ""}${servicesText}\nادائیگی کا طریقہ: ${params.method}\n${params.deadline ? `آخری تاریخ: ${params.deadline}\n` : ""}${structuredRowsText.length > 0 ? `${structuredRowsText.join("\n")}\n` : ""}ہدایات:\n${params.instructions}\n\nتصدیق کے بعد آپ کی PDF رسید اور پراجیکٹ مائل اسٹونز فعال ہو جائیں گے۔\nسپورٹ: ${managerEmail}\nUPI PIN یا OTP کبھی شیئر نہ کریں۔\nپورٹل: ${portalUrl}`
        : `Hi ${params.customerName}${clientGreetingMeta},\n\nPayment instructions for ${params.quoteRef}${params.packageName ? ` (${params.packageName})` : ""}:\nTotal Amount Due: ${formatInr(params.amountPayableInr)}${typeof params.setupFeeInr === "number" && params.setupFeeInr > 0 ? `\nSetup Fee: ${formatInr(params.setupFeeInr)}` : ""}${typeof params.recurringMonthlyInr === "number" && params.recurringMonthlyInr > 0 ? `\nRecurring Monthly: ${formatInr(params.recurringMonthlyInr)}/mo` : ""}${servicesText}\nMethod: ${params.method}\n${params.deadline ? `Due Date: ${params.deadline}\n` : ""}${structuredRowsText.length > 0 ? `${structuredRowsText.join("\n")}\n` : ""}Instructions:\n${params.instructions}\n\nWhat happens next: Submit your UTR/reference in the Client Portal. Once STARKVEN verifies receipt against our business account, your paid PDF receipt (Billing ID) and project milestones will unlock.\nSupport: ${managerEmail}\nImportant: Never share UPI PINs, OTPs, or passwords.\nPortal: ${portalUrl}`;

  return { subject, html, text };
}

export async function sendPaymentInstructionsEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  businessName?: string | null;
  packageName?: string;
  setupFeeInr?: number;
  selectedServices?: Array<{ service_name: string; billing_type?: string; quantity?: number; line_total_inr?: number }>;
  amountPayableInr: number;
  recurringMonthlyInr?: number;
  method: string;
  instructions: string;
  deadline?: string | null;
  details?: StructuredPaymentDetails | null;
  qrAttachment?: EmailAttachment | null;
  qrLabel?: string | null;
  lang?: SupportedLanguage;
  customerId?: string | null;
  idempotencyKey?: string | null;
}): Promise<EmailSendOutcome> {
  const managerEmail = getManagerEmail();
  const hasInlineQr = Boolean(params.qrAttachment?.content);
  const qrCid = params.qrAttachment?.content_id || "starkven-upi-qr";

  const rendered = renderPaymentInstructionsEmailContent({
    quotationId: params.quotationId,
    quoteRef: params.quoteRef,
    customerName: params.customerName,
    businessName: params.businessName,
    packageName: params.packageName,
    setupFeeInr: params.setupFeeInr,
    selectedServices: params.selectedServices,
    amountPayableInr: params.amountPayableInr,
    recurringMonthlyInr: params.recurringMonthlyInr,
    method: params.method,
    instructions: params.instructions,
    deadline: params.deadline,
    details: params.details,
    qrImageSrc: hasInlineQr ? `cid:${qrCid}` : null,
    qrLabel: params.qrLabel,
    lang: params.lang,
  });

  return sendViaResend({
    to: params.customerEmail,
    emailType: "payment_instructions",
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    replyTo: managerEmail,
    attachments: hasInlineQr
      ? [
          {
            filename: params.qrAttachment!.filename,
            content: params.qrAttachment!.content,
            content_id: qrCid,
            content_type: params.qrAttachment!.content_type || "image/png",
          },
        ]
      : undefined,
    supabase: params.supabase,
    quotationId: params.quotationId,
    customerId: params.customerId,
    idempotencyKey: params.idempotencyKey,
  });
}

export async function sendPaidReceiptEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  invoiceId: string;
  billingId: string;
  quoteRef: string;
  packageName?: string | null;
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
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const isRtl = isAr || isUr;
  const isCopy = Boolean(params.isResendCopy);

  const subject = isFr
    ? isCopy
      ? `STARKVEN Copie du reçu acquitté — ID ${params.billingId} (${params.quoteRef})`
      : `STARKVEN Paiement confirmé — ID ${params.billingId} (${params.quoteRef})`
    : isAr
      ? isCopy
        ? `STARKVEN نسخة من إيصال الدفع المؤكد — ${params.billingId} (${params.quoteRef})`
        : `STARKVEN تم تأكيد الدفع — ${params.billingId} (${params.quoteRef})`
      : isUr
        ? isCopy
          ? `STARKVEN تصدیق شدہ ادائیگی کی رسید کی نقل — ${params.billingId} (${params.quoteRef})`
          : `STARKVEN ادائیگی کی تصدیق — ${params.billingId} (${params.quoteRef})`
        : isCopy
          ? `STARKVEN Copy of Verified Paid Receipt — Billing ID ${params.billingId} (${params.quoteRef})`
          : `STARKVEN Payment Confirmed — Billing ID ${params.billingId} (${params.quoteRef})`;

  const html = isRtl
    ? `
    <div dir="rtl" style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies",
        titleHtml: isAr
          ? `${isCopy ? "نسخة الإيصال المؤكد" : "تم تأكيد الدفع"} — ${escapeHtml(params.billingId)}`
          : `${isCopy ? "تصدیق شدہ رسید کی نقل" : "ادائیگی کی تصدیق"} — ${escapeHtml(params.billingId)}`,
        isRtl: true,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">${isAr ? "مرحباً" : "السلام علیکم"} ${escapeHtml(params.customerName)}،</p>
        <p style="margin:0 0 16px;">${
          isAr
            ? isCopy
              ? `هذه نسخة من الإيصال الرسمي للدفع المؤكد بتاريخ ${escapeHtml(params.paymentDate)}. لم يتم خصم أي مبلغ جديد.`
              : "تم التحقق من دفعتك وتأكيدها يدوياً من قبل STARKVEN Technologies."
            : isCopy
              ? `یہ ${escapeHtml(params.paymentDate)} کو تصدیق شدہ سرکاری رسید کی نقل ہے۔ کوئی نئی رقم وصول نہیں کی گئی۔`
              : "STARKVEN Technologies کی جانب سے آپ کی ادائیگی کی دستی تصدیق کر دی گئی ہے۔"
        }</p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>${isAr ? "معرّف الفوترة :" : "بلنگ آئی ڈی :"}</strong> <span style="font-family:monospace;font-size:15px;">${escapeHtml(params.billingId)}</span></p>
          <p style="margin:0 0 6px;"><strong>${isAr ? "مرجع العرض :" : "کوٹیشن حوالہ :"}</strong> ${escapeHtml(params.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>${isAr ? "المبلغ المستلم :" : "موصولہ رقم :"}</strong> ${formatInr(params.amountReceivedInr)}</p>
          <p style="margin:0 0 6px;"><strong>${isAr ? "تاريخ الدفع :" : "تاریخ ادائیگی :"}</strong> ${escapeHtml(params.paymentDate)}</p>
          <p style="margin:0 0 6px;"><strong>${isAr ? "الطريقة :" : "طریقہ :"}</strong> ${escapeHtml(params.paymentMethod)}</p>
          ${params.paymentReference ? `<p style="margin:0 0 6px;"><strong>${isAr ? "المرجع :" : "حوالہ :"}</strong> ${escapeHtml(maskPaymentReference(params.paymentReference) || "")}</p>` : ""}
          <p style="margin:0;"><strong>${isAr ? "الاشتراك الشهري :" : "ماہانہ فیس :"}</strong> ${formatInr(params.recurringMonthlyInr)}/${isAr ? "شهر" : "ماہ"}</p>
        </div>
        <a href="${escapeHtml(receiptPdfUrl)}" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;margin-left:8px;">
          ${isAr ? "تحميل الإيصال PDF" : "PDF رسید ڈاؤن لوڈ کریں"}
        </a>
        <a href="${escapeHtml(portalUrl)}" style="display:inline-block;border:1px solid #d1cce6;color:#111018;text-decoration:none;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;">
          ${isAr ? "فتح في البوابة" : "پورٹل میں دیکھیں"}
        </a>
      </div>
    </div>
  `
    : isFr
    ? `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.5;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: `STARKVEN Technologies — ${isCopy ? "Copie du reçu officiel" : "Reçu officiel"}`,
        titleHtml: `${isCopy ? "Copie du reçu de paiement vérifié" : "Paiement confirmé"} — ID ${escapeHtml(params.billingId)}`,
      })}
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
          ${params.paymentReference ? `<p style="margin:0 0 6px;"><strong>Référence :</strong> ${escapeHtml(maskPaymentReference(params.paymentReference) || "")}</p>` : ""}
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
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: `STARKVEN Technologies — ${isCopy ? "Copy of Official Receipt" : "Official Receipt"}`,
        titleHtml: `${isCopy ? "Verified Paid Receipt Copy" : "Payment Confirmed"} — Billing ID ${escapeHtml(params.billingId)}`,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 16px;">${
          isCopy
            ? `This is a requested copy of your previously confirmed payment receipt recorded on ${escapeHtml(params.paymentDate)}. No new payment was processed.`
            : "Your payment has been manually verified and confirmed by STARKVEN Technologies."
        }</p>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:16px;font-size:13px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Payment Confirmation Status:</strong> Verified &amp; Confirmed</p>
          <p style="margin:0 0 6px;"><strong>Unique Billing ID:</strong> <span style="font-family:monospace;font-size:15px;">${escapeHtml(params.billingId)}</span></p>
          <p style="margin:0 0 6px;"><strong>Quotation Reference:</strong> ${escapeHtml(params.quoteRef)}</p>
          ${params.packageName ? `<p style="margin:0 0 6px;"><strong>Package / Project Scope:</strong> ${escapeHtml(params.packageName)}</p>` : ""}
          <p style="margin:0 0 6px;"><strong>Verified Amount Received:</strong> ${formatInr(params.amountReceivedInr)}</p>
          <p style="margin:0 0 6px;"><strong>Payment Date:</strong> ${escapeHtml(params.paymentDate)}</p>
          <p style="margin:0 0 6px;"><strong>Payment Method:</strong> ${escapeHtml(params.paymentMethod)}</p>
          ${params.paymentReference ? `<p style="margin:0 0 6px;"><strong>Reference:</strong> ${escapeHtml(maskPaymentReference(params.paymentReference) || "")}</p>` : ""}
          <p style="margin:0;"><strong>Future Recurring Monthly Charge:</strong> ${formatInr(params.recurringMonthlyInr)}/mo (billed separately)</p>
        </div>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;font-size:12px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Next Steps:</strong> Your project workspace and milestones are active in your Client Portal. Support &amp; billing contact: ${escapeHtml(managerEmail)}.</p>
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
    : isAr
      ? `مرحباً ${params.customerName}،\n\n${isCopy ? "نسخة من الإيصال المؤكد" : "تم تأكيد الدفع"}\nالمعرف: ${params.billingId}\nمرجع العرض: ${params.quoteRef}\nالمبلغ: ${formatInr(params.amountReceivedInr)}\nالتاريخ: ${params.paymentDate}\nالإيصال PDF: ${receiptPdfUrl}\nالبوابة: ${portalUrl}`
      : isUr
        ? `السلام علیکم ${params.customerName}،\n\n${isCopy ? "تصدیق شدہ رسید کی نقل" : "ادائیگی کی تصدیق ہوگئی"}\nبلنگ آئی ڈی: ${params.billingId}\nکوٹیشن: ${params.quoteRef}\nرقم: ${formatInr(params.amountReceivedInr)}\nتاریخ: ${params.paymentDate}\nرسید PDF: ${receiptPdfUrl}\nپورٹل: ${portalUrl}`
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
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const isRtl = isAr || isUr;
  const subject = isFr
    ? `Mise à jour du devis STARKVEN (${params.quoteRef}) — Annulé`
    : isAr
      ? `تحديث عرض السعر STARKVEN (${params.quoteRef}) — ملغى`
      : isUr
        ? `STARKVEN کوٹیشن اپ ڈیٹ (${params.quoteRef}) — منسوخ`
        : `STARKVEN Quotation Update (${params.quoteRef}) — Cancelled`;
  const html = isRtl
    ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;"><div style="background:#111018;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;"><h1 style="margin:0;font-size:18px;">${isAr ? `تم إلغاء العرض — ${escapeHtml(params.quoteRef)}` : `کوٹیشن منسوخ — ${escapeHtml(params.quoteRef)}`}</h1></div><div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p style="margin:0 0 12px;">${isAr ? "مرحباً" : "السلام علیکم"} ${escapeHtml(params.customerName)}،</p><p style="margin:0 0 12px;">${isAr ? `تم إلغاء عرض السعر <strong>${escapeHtml(params.quoteRef)}</strong>.` : `آپ کی کوٹیشن <strong>${escapeHtml(params.quoteRef)}</strong> منسوخ کر دی گئی ہے۔`}</p><p style="margin:0 0 16px;"><strong>${isAr ? "السبب :" : "وجہ :"}</strong> ${escapeHtml(params.reason)}</p><p style="margin:0;font-size:12px;color:#4a4958;">${isAr ? "للاستفسار :" : "رابطہ :"} ${escapeHtml(managerEmail)}</p></div></div>`
    : isFr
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
    : isAr
      ? `مرحباً ${params.customerName}، تم إلغاء العرض ${params.quoteRef}. السبب: ${params.reason}. للتواصل: ${managerEmail}`
      : isUr
        ? `السلام علیکم ${params.customerName}، کوٹیشن ${params.quoteRef} منسوخ کر دی گئی ہے۔ وجہ: ${params.reason}۔ رابطہ: ${managerEmail}`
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
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";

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
    : isAr
      ? "STARKVEN Technologies — تم استلام استفسارك"
      : isUr
        ? "STARKVEN Technologies — آپ کی انکوائری موصول ہوگئی"
        : "STARKVEN Technologies — Enquiry Received";
  const custHtml = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111018;line-height:1.5;"><p>Bonjour ${escapeHtml(params.fullName)},</p><p>Merci d'avoir contacté STARKVEN Technologies au sujet de <strong>${escapeHtml(params.service)}</strong>. Notre équipe vous répondra sous un jour ouvré.</p></div>`
    : isAr
      ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;"><p>مرحباً ${escapeHtml(params.fullName)}،</p><p>شكراً لتواصلك مع STARKVEN Technologies بخصوص <strong>${escapeHtml(params.service)}</strong>. سيتواصل معك فريقنا قريباً.</p></div>`
      : isUr
        ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;"><p>السلام علیکم ${escapeHtml(params.fullName)}،</p><p><strong>${escapeHtml(params.service)}</strong> کے حوالے سے STARKVEN Technologies سے رابطہ کرنے کا شکریہ۔ ہماری ٹیم جلد جواب دے گی۔</p></div>`
        : `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111018;line-height:1.5;"><p>Hi ${escapeHtml(params.fullName)},</p><p>Thank you for contacting STARKVEN Technologies regarding <strong>${escapeHtml(params.service)}</strong>. Our team will review your enquiry and reply shortly.</p></div>`;
  const custText = isFr
    ? `Bonjour ${params.fullName}, merci d'avoir contacté STARKVEN Technologies concernant ${params.service}. Notre équipe vous répondra prochainement.`
    : isAr
      ? `مرحباً ${params.fullName}، شكراً لتواصلك مع STARKVEN Technologies بخصوص ${params.service}.`
      : isUr
        ? `السلام علیکم ${params.fullName}، ${params.service} کے حوالے سے رابطہ کرنے کا شکریہ۔`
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
      idempotencyKey: params.enquiryId ? `enquiry-mgr-${params.enquiryId}` : null,
    }),
    sendViaResend({
      to: params.email,
      emailType: "client_enquiry_acknowledgement",
      subject: custSubject,
      html: custHtml,
      text: custText,
      replyTo: managerEmail,
      supabase: params.supabase,
      idempotencyKey: params.enquiryId ? `enquiry-cust-${params.enquiryId}` : null,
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
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const projectUrl = `${siteUrl}/portal/milestones`;
  const subject = isFr
    ? `Mise à jour de jalon (${params.projectRef}) — ${params.milestoneTitle}`
    : isAr
      ? `تحديث مرحلة المشروع (${params.projectRef}) — ${params.milestoneTitle}`
      : isUr
        ? `پراجیکٹ مائل اسٹون اپ ڈیٹ (${params.projectRef}) — ${params.milestoneTitle}`
        : `Project Milestone Update (${params.projectRef}) — ${params.milestoneTitle}`;
  const html = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;"><p>Bonjour ${escapeHtml(params.customerName)},</p><p>Le jalon <strong>${escapeHtml(params.milestoneTitle)}</strong> de votre projet <strong>${escapeHtml(params.projectRef)}</strong> est passé au statut <strong>${escapeHtml(params.statusLabel)}</strong>.</p>${params.updateSummary ? `<p>${escapeHtml(params.updateSummary)}</p>` : ""}<p><a href="${escapeHtml(projectUrl)}">Voir les jalons dans l'Espace Client</a></p></div>`
    : isAr
      ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;text-align:right;"><p>مرحباً ${escapeHtml(params.customerName)}،</p><p>أصبحت حالة المرحلة <strong>${escapeHtml(params.milestoneTitle)}</strong> للمشروع <strong>${escapeHtml(params.projectRef)}</strong> هي <strong>${escapeHtml(params.statusLabel)}</strong>.</p>${params.updateSummary ? `<p>${escapeHtml(params.updateSummary)}</p>` : ""}<p><a href="${escapeHtml(projectUrl)}">عرض المراحل في البوابة</a></p></div>`
      : isUr
        ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;text-align:right;"><p>السلام علیکم ${escapeHtml(params.customerName)}،</p><p>پراجیکٹ <strong>${escapeHtml(params.projectRef)}</strong> کا مائل اسٹون <strong>${escapeHtml(params.milestoneTitle)}</strong> اب <strong>${escapeHtml(params.statusLabel)}</strong> ہے۔</p>${params.updateSummary ? `<p>${escapeHtml(params.updateSummary)}</p>` : ""}<p><a href="${escapeHtml(projectUrl)}">پورٹل میں دیکھیں</a></p></div>`
        : `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;"><p>Hi ${escapeHtml(params.customerName)},</p><p>Milestone <strong>${escapeHtml(params.milestoneTitle)}</strong> for project <strong>${escapeHtml(params.projectRef)}</strong> is now marked as <strong>${escapeHtml(params.statusLabel)}</strong>.</p>${params.updateSummary ? `<p>${escapeHtml(params.updateSummary)}</p>` : ""}<p><a href="${escapeHtml(projectUrl)}">View Milestones in Client Portal</a></p></div>`;
  const text = isFr
    ? `Bonjour ${params.customerName}, le jalon "${params.milestoneTitle}" (${params.projectRef}) est maintenant : ${params.statusLabel}. ${params.updateSummary}\n${projectUrl}`
    : isAr
      ? `مرحباً ${params.customerName}، المرحلة "${params.milestoneTitle}" (${params.projectRef}): ${params.statusLabel}. ${params.updateSummary}\n${projectUrl}`
      : isUr
        ? `السلام علیکم ${params.customerName}، مائل اسٹون "${params.milestoneTitle}" (${params.projectRef}): ${params.statusLabel}۔ ${params.updateSummary}\n${projectUrl}`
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

export async function sendPaymentRejectedEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  reason: string;
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const portalUrl = `${siteUrl}/portal/requests/${params.quotationId}`;
  const managerEmail = getManagerEmail();
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const subject = isFr
    ? `STARKVEN Vérification de paiement requise — ${params.quoteRef}`
    : isAr
      ? `STARKVEN تعذر تأكيد مرجع الدفع — ${params.quoteRef}`
      : isUr
        ? `STARKVEN ادائیگی کی تصدیق درکار ہے — ${params.quoteRef}`
        : `STARKVEN Payment Reference Not Confirmed — ${params.quoteRef}`;

  const html = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.5;">${renderBrandEmailHeader({ siteUrl, eyebrow: "STARKVEN Technologies", titleHtml: `Vérification de paiement requise — ${escapeHtml(params.quoteRef)}` })}<div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p>Bonjour ${escapeHtml(params.customerName)},</p><p>La vérification de votre paiement pour le devis <strong>${escapeHtml(params.quoteRef)}</strong> n'a pas pu être finalisée.</p><p><strong>Motif :</strong> ${escapeHtml(params.reason)}</p><p>Veuillez consulter votre <a href="${escapeHtml(portalUrl)}">Espace Client</a> ou contacter ${escapeHtml(managerEmail)}.</p></div></div>`
    : isAr
      ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;">${renderBrandEmailHeader({ siteUrl, eyebrow: "STARKVEN Technologies", titleHtml: `تعذر تأكيد مرجع الدفع — ${escapeHtml(params.quoteRef)}`, isRtl: true })}<div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p>مرحباً ${escapeHtml(params.customerName)}،</p><p>تعذر إتمام التحقق من الدفع لعرض السعر <strong>${escapeHtml(params.quoteRef)}</strong>.</p><p><strong>السبب :</strong> ${escapeHtml(params.reason)}</p><p>يرجى مراجعة <a href="${escapeHtml(portalUrl)}">بوابة العميل</a> أو التواصل على ${escapeHtml(managerEmail)}.</p></div></div>`
      : isUr
        ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;">${renderBrandEmailHeader({ siteUrl, eyebrow: "STARKVEN Technologies", titleHtml: `ادائیگی کی تصدیق درکار ہے — ${escapeHtml(params.quoteRef)}`, isRtl: true })}<div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p>السلام علیکم ${escapeHtml(params.customerName)}،</p><p>کوٹیشن <strong>${escapeHtml(params.quoteRef)}</strong> کے لیے ادائیگی کی تصدیق مکمل نہ ہو سکی۔</p><p><strong>وجہ :</strong> ${escapeHtml(params.reason)}</p><p>براہ کرم <a href="${escapeHtml(portalUrl)}">پورٹل</a> دیکھیں یا ${escapeHtml(managerEmail)} پر رابطہ کریں۔</p></div></div>`
        : `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.5;">${renderBrandEmailHeader({ siteUrl, eyebrow: "STARKVEN Technologies", titleHtml: `Payment Verification Could Not Be Completed — ${escapeHtml(params.quoteRef)}` })}<div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p>Hi ${escapeHtml(params.customerName)},</p><p>Payment verification for quotation <strong>${escapeHtml(params.quoteRef)}</strong> could not be completed.</p><p><strong>Reason:</strong> ${escapeHtml(params.reason)}</p><p>Please review the instructions on your <a href="${escapeHtml(portalUrl)}">Client Portal quotation page</a> and resubmit accurate confirmation details via Google Forms, or contact STARKVEN billing support at ${escapeHtml(managerEmail)}.</p></div></div>`;

  const text = isFr
    ? `Bonjour ${params.customerName},\nVotre déclaration de paiement (${params.quoteRef}) n'a pas pu être validée : ${params.reason}\nEspace Client : ${portalUrl}`
    : isAr
      ? `مرحباً ${params.customerName}، تعذر تأكيد الدفع (${params.quoteRef}): ${params.reason}\nالبوابة: ${portalUrl}`
      : isUr
        ? `السلام علیکم ${params.customerName}، ادائیگی کی تصدیق نہ ہو سکی (${params.quoteRef}): ${params.reason}\nپورٹل: ${portalUrl}`
        : `Hi ${params.customerName},\nYour payment submission (${params.quoteRef}) could not be verified: ${params.reason}\nPortal: ${portalUrl}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "payment_rejected",
    subject,
    html,
    text,
    replyTo: managerEmail,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}

export async function sendRefundRecordedEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  refundAmountInr: number;
  refundDate: string;
  refundReason: string;
  maskedReference?: string | null;
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const managerEmail = getManagerEmail();
  const lang = params.lang || "en";
  const isFr = lang === "fr";
  const isAr = lang === "ar";
  const isUr = lang === "ur";
  const subject = isFr
    ? `STARKVEN Remboursement enregistré — ${params.quoteRef}`
    : isAr
      ? `STARKVEN تم تسجيل استرداد — ${params.quoteRef}`
      : isUr
        ? `STARKVEN رقم واپسی ریکارڈ ہوگئی — ${params.quoteRef}`
        : `STARKVEN Refund Recorded — ${params.quoteRef}`;
  const html = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.5;"><p>Bonjour ${escapeHtml(params.customerName)},</p><p>Un remboursement de <strong>${formatInr(params.refundAmountInr)}</strong> a été enregistré le ${escapeHtml(params.refundDate)} pour le devis <strong>${escapeHtml(params.quoteRef)}</strong>.</p>${params.maskedReference ? `<p><strong>Référence :</strong> ${escapeHtml(params.maskedReference)}</p>` : ""}<p><strong>Motif :</strong> ${escapeHtml(params.refundReason)}</p></div>`
    : isAr
      ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;"><p>مرحباً ${escapeHtml(params.customerName)}،</p><p>تم تسجيل استرداد بمبلغ <strong>${formatInr(params.refundAmountInr)}</strong> بتاريخ ${escapeHtml(params.refundDate)} لعرض السعر <strong>${escapeHtml(params.quoteRef)}</strong>.</p>${params.maskedReference ? `<p><strong>المرجع :</strong> ${escapeHtml(params.maskedReference)}</p>` : ""}<p><strong>السبب :</strong> ${escapeHtml(params.refundReason)}</p></div>`
      : isUr
        ? `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.65;text-align:right;"><p>السلام علیکم ${escapeHtml(params.customerName)}،</p><p>کوٹیشن <strong>${escapeHtml(params.quoteRef)}</strong> کے لیے ${escapeHtml(params.refundDate)} کو <strong>${formatInr(params.refundAmountInr)}</strong> کا ریفنڈ ریکارڈ کر لیا گیا ہے۔</p>${params.maskedReference ? `<p><strong>حوالہ :</strong> ${escapeHtml(params.maskedReference)}</p>` : ""}<p><strong>وجہ :</strong> ${escapeHtml(params.refundReason)}</p></div>`
        : `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.5;"><p>Hi ${escapeHtml(params.customerName)},</p><p>A refund of <strong>${formatInr(params.refundAmountInr)}</strong> was recorded on ${escapeHtml(params.refundDate)} for quotation <strong>${escapeHtml(params.quoteRef)}</strong>.</p>${params.maskedReference ? `<p><strong>Reference:</strong> ${escapeHtml(params.maskedReference)}</p>` : ""}<p><strong>Reason:</strong> ${escapeHtml(params.refundReason)}</p></div>`;
  const text = isFr
    ? `Bonjour ${params.customerName},\nRemboursement enregistré : ${formatInr(params.refundAmountInr)} (${params.refundDate}) pour ${params.quoteRef}. Motif : ${params.refundReason}`
    : isAr
      ? `مرحباً ${params.customerName}، تم تسجيل استرداد: ${formatInr(params.refundAmountInr)} (${params.refundDate}) للعرض ${params.quoteRef}. السبب: ${params.refundReason}`
      : isUr
        ? `السلام علیکم ${params.customerName}، ریفنڈ ریکارڈ: ${formatInr(params.refundAmountInr)} (${params.refundDate}) کوٹیشن ${params.quoteRef}۔ وجہ: ${params.refundReason}`
        : `Hi ${params.customerName},\nRefund recorded: ${formatInr(params.refundAmountInr)} (${params.refundDate}) for ${params.quoteRef}. Reason: ${params.refundReason}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "payment_refunded",
    subject,
    html,
    text,
    replyTo: managerEmail,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}

export async function sendPaymentMoreInfoEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  requestNote: string;
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const portalUrl = `${siteUrl}/portal/requests/${params.quotationId}`;
  const managerEmail = getManagerEmail();
  const isFr = params.lang === "fr";
  const subject = isFr
    ? `STARKVEN Informations complémentaires requises — ${params.quoteRef}`
    : `STARKVEN Additional Payment Details Requested — ${params.quoteRef}`;

  const html = isFr
    ? `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.5;">${renderBrandEmailHeader({ siteUrl, eyebrow: "STARKVEN Technologies", titleHtml: `Informations complémentaires — ${escapeHtml(params.quoteRef)}` })}<div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p>Bonjour ${escapeHtml(params.customerName)},</p><p>Notre équipe de facturation a besoin d'une précision pour finaliser la vérification de votre paiement concernant le devis <strong>${escapeHtml(params.quoteRef)}</strong> :</p><p style="padding:12px;background:#faf9fe;border:1px solid #e6e4f0;border-radius:8px;">${escapeHtml(params.requestNote)}</p><p>Ouvrez votre <a href="${escapeHtml(portalUrl)}">Espace Client</a> pour utiliser le formulaire Google Forms ou répondez à ${escapeHtml(managerEmail)}. Ne partagez jamais de code PIN UPI ou mot de passe bancaire.</p></div></div>`
    : `<div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.5;">${renderBrandEmailHeader({ siteUrl, eyebrow: "STARKVEN Technologies", titleHtml: `Payment Verification Info Requested — ${escapeHtml(params.quoteRef)}` })}<div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;"><p>Hi ${escapeHtml(params.customerName)},</p><p>To complete manual verification for quotation <strong>${escapeHtml(params.quoteRef)}</strong>, STARKVEN billing needs additional confirmation details:</p><p style="padding:12px;background:#faf9fe;border:1px solid #e6e4f0;border-radius:8px;">${escapeHtml(params.requestNote)}</p><p>Please open your <a href="${escapeHtml(portalUrl)}">Client Portal quotation page</a> to submit updated details via the Google Form, or reply to ${escapeHtml(managerEmail)}. Never share UPI PINs, OTPs, or banking passwords.</p></div></div>`;

  const text = isFr
    ? `Bonjour ${params.customerName},\nPrécision demandée pour ${params.quoteRef} : ${params.requestNote}\nPortail : ${portalUrl}\nContact : ${managerEmail}`
    : `Hi ${params.customerName},\nAdditional payment confirmation requested for ${params.quoteRef}: ${params.requestNote}\nPortal: ${portalUrl}\nSupport: ${managerEmail}`;

  return sendViaResend({
    to: params.customerEmail,
    emailType: "payment_more_info",
    subject,
    html,
    text,
    replyTo: managerEmail,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}

export function renderGoogleFormPaymentRequestEmail(params: {
  quoteRef: string;
  customerName: string;
  packageName?: string | null;
  amountDueInr: number;
  googleFormUrl: string;
  qrImageUrl?: string | null;
  instructions?: string | null;
  lang?: SupportedLanguage;
}): { subject: string; html: string; text: string } {
  const siteUrl = getSiteUrl();
  const isFr = params.lang === "fr";
  const subject = isFr
    ? `STARKVEN — Demande de paiement (${params.quoteRef})`
    : `STARKVEN Payment Request — ${params.quoteRef}`;

  const qrBlock = params.qrImageUrl
    ? `<div style="margin:16px 0;padding:14px;border:1px solid #e6e4f0;border-radius:10px;background:#faf9fe;text-align:center;">
         <p style="margin:0 0 8px;font-size:12px;font-weight:700;color:#111018;">${isFr ? "QR Code de paiement" : "Payment QR Code"}</p>
         <img src="${escapeHtml(params.qrImageUrl)}" alt="STARKVEN Payment QR" style="max-width:220px;height:auto;border-radius:8px;border:1px solid #e6e4f0;background:#ffffff;padding:6px;" />
       </div>`
    : "";

  const instructionsBlock = params.instructions?.trim()
    ? `<div style="margin:14px 0;padding:12px;border:1px solid #e6e4f0;border-radius:10px;background:#faf9fe;font-size:13px;color:#111018;white-space:pre-line;">
         <p style="margin:0 0 6px;font-weight:700;">${isFr ? "Instructions de paiement" : "Payment Instructions"}</p>
         ${escapeHtml(params.instructions.trim())}
       </div>`
    : "";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.55;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies",
        titleHtml: isFr
          ? `Demande de paiement — ${escapeHtml(params.quoteRef)}`
          : `Payment Request — ${escapeHtml(params.quoteRef)}`,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;font-size:13px;">
        <p style="margin:0 0 12px;">${isFr ? "Bonjour" : "Hi"} ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 14px;">
          ${isFr
            ? "Voici les détails de votre demande de paiement pour le devis ci-dessous :"
            : "Please find the payment details for your STARKVEN quotation below:"}
        </p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>${isFr ? "Référence du devis :" : "Quotation Reference:"}</strong> ${escapeHtml(params.quoteRef)}</p>
          ${params.packageName ? `<p style="margin:0 0 6px;"><strong>${isFr ? "Forfait :" : "Package:"}</strong> ${escapeHtml(params.packageName)}</p>` : ""}
          <p style="margin:0;"><strong>${isFr ? "Montant convenu dû :" : "Agreed Amount Due:"}</strong> ${formatInr(params.amountDueInr)}</p>
        </div>
        ${qrBlock}
        ${instructionsBlock}
        <p style="margin:0 0 14px;">
          ${isFr
            ? "Après avoir effectué le paiement, veuillez soumettre vos informations exactes (nom complet, e-mail enregistré, référence de devis, montant payé, date, application UPI et numéro de transaction / UTR) via le formulaire officiel ci-dessous :"
            : "After completing your payment, please submit your accurate payment details (full name, registered email, quotation reference, amount paid, payment date, payment app, and transaction ID / UTR) using the official Google Form below:"}
        </p>
        <p style="margin:0 0 16px;">
          <a href="${escapeHtml(params.googleFormUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:11px 18px;border-radius:999px;font-weight:700;">
            ${isFr ? "Soumettre les détails du paiement" : "Submit Payment Details"}
          </a>
        </p>
        <p style="margin:0 0 10px;padding:10px 12px;border-radius:8px;background:#fffbeb;border:1px solid #fde68a;color:#78350f;font-size:12px;">
          ${isFr
            ? "Important : Tous les paiements font l'objet d'une vérification manuelle par l'équipe STARKVEN avant l'activation du projet. Ne communiquez jamais votre code PIN UPI, OTP ou mot de passe bancaire."
            : "Note: Payment is subject to manual verification by STARKVEN Technologies before project activation. Never share UPI PINs, OTPs, or banking passwords."}
        </p>
        <p style="margin:0;font-size:12px;color:#4a4958;">
          ${isFr ? "Contact :" : "Support:"} ${STARKVEN_CONTACT_EMAIL}
        </p>
      </div>
    </div>
  `;

  const text = [
    `STARKVEN Technologies — ${isFr ? "Demande de paiement" : "Payment Request"} (${params.quoteRef})`,
    `${isFr ? "Client" : "Client"}: ${params.customerName}`,
    `${isFr ? "Montant convenu dû" : "Agreed Amount Due"}: ${formatInr(params.amountDueInr)}`,
    params.instructions?.trim() ? `\n${params.instructions.trim()}` : "",
    params.qrImageUrl ? `\nPayment QR URL: ${params.qrImageUrl}` : "",
    `\n${isFr ? "Soumettre les détails du paiement" : "Submit Payment Details"}: ${params.googleFormUrl}`,
    `\nNote: Payment is subject to manual verification by STARKVEN Technologies before project activation.`,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export async function sendGoogleFormPaymentRequestEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  quoteRef: string;
  customerName: string;
  customerEmail: string;
  packageName?: string | null;
  amountDueInr: number;
  googleFormUrl: string;
  qrImageUrl?: string | null;
  instructions?: string | null;
  lang?: SupportedLanguage;
}): Promise<EmailSendOutcome> {
  const rendered = renderGoogleFormPaymentRequestEmail(params);
  return sendViaResend({
    to: params.customerEmail,
    emailType: "google_form_payment_request",
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}

export async function sendVerifiedPaymentReceiptEmail(params: {
  supabase?: SupabaseClient | null;
  quotationId: string;
  customerName: string;
  customerEmail: string;
  quoteRef: string;
  receiptNumber: string;
  verificationId: string;
  verificationUrl: string;
  amountReceivedInr: number;
  paymentDate: string;
  pdfBuffer?: Uint8Array | null;
}): Promise<EmailSendOutcome> {
  const siteUrl = getSiteUrl();
  const subject = `STARKVEN Verified Payment Receipt — ${params.receiptNumber} (${params.quoteRef})`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;color:#111018;line-height:1.55;">
      ${renderBrandEmailHeader({
        siteUrl,
        eyebrow: "STARKVEN Technologies — Official Receipt",
        titleHtml: `Payment Receipt — ${escapeHtml(params.receiptNumber)}`,
      })}
      <div style="border:1px solid #e6e4f0;border-top:none;padding:24px;border-radius:0 0 12px 12px;background:#ffffff;font-size:13px;">
        <p style="margin:0 0 12px;">Hi ${escapeHtml(params.customerName)},</p>
        <p style="margin:0 0 14px;">
          Your payment has been independently verified by STARKVEN Technologies. Your official payment receipt is attached to this email.
        </p>
        <div style="background:#faf9fe;border:1px solid #e6e4f0;border-radius:10px;padding:14px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Receipt Number:</strong> ${escapeHtml(params.receiptNumber)}</p>
          <p style="margin:0 0 6px;"><strong>Verification ID:</strong> <code>${escapeHtml(params.verificationId)}</code></p>
          <p style="margin:0 0 6px;"><strong>Quotation Reference:</strong> ${escapeHtml(params.quoteRef)}</p>
          <p style="margin:0 0 6px;"><strong>Verified Amount:</strong> ${formatInr(params.amountReceivedInr)}</p>
          <p style="margin:0;"><strong>Payment Date:</strong> ${escapeHtml(params.paymentDate)}</p>
        </div>
        <p style="margin:0 0 14px;">
          <a href="${escapeHtml(params.verificationUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#6d28d9;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-weight:700;">
            Verify Receipt Online
          </a>
        </p>
        <p style="margin:0;font-size:12px;color:#4a4958;">
          You can verify this document anytime at ${escapeHtml(params.verificationUrl)} or contact ${STARKVEN_CONTACT_EMAIL}.
        </p>
      </div>
    </div>
  `;

  const text = [
    `STARKVEN Technologies — Official Payment Receipt (${params.receiptNumber})`,
    `Customer: ${params.customerName}`,
    `Quotation Reference: ${params.quoteRef}`,
    `Verified Amount: ${formatInr(params.amountReceivedInr)}`,
    `Payment Date: ${params.paymentDate}`,
    `Verification ID: ${params.verificationId}`,
    `Verify online: ${params.verificationUrl}`,
  ].join("\n");

  const attachments: EmailAttachment[] = params.pdfBuffer
    ? [
        {
          filename: `${params.receiptNumber}.pdf`,
          content: Buffer.from(params.pdfBuffer).toString("base64"),
          content_type: "application/pdf",
        },
      ]
    : [];

  return sendViaResend({
    to: params.customerEmail,
    emailType: "verified_payment_receipt",
    subject,
    html,
    text,
    attachments,
    supabase: params.supabase,
    quotationId: params.quotationId,
  });
}
