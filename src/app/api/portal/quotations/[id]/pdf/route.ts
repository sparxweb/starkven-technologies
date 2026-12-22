import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { buildQuotationPdfBuffer } from "@/lib/pdf/documents";
import { lookupCustomerPreferredLanguage } from "@/lib/email/quotations";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Backend unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Authentication required." }, { status: 401 });
  }
  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json({ ok: false, message: "Email verification required." }, { status: 403 });
  }

  const [{ data: quote, error: quoteErr }, { data: profile }] = await Promise.all([
    supabase
      .from("quotation_requests")
      .select("*, quotation_items(*)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  if (quoteErr || !quote) {
    return NextResponse.json({ ok: false, message: "Quotation not found." }, { status: 404 });
  }

  const isAdmin = profile?.role === "admin";
  if (quote.customer_id !== user.id && !isAdmin) {
    return NextResponse.json({ ok: false, message: "Forbidden." }, { status: 403 });
  }

  const contact = (quote.contact_json ?? {}) as Record<string, string>;
  const business = (quote.business_json ?? {}) as Record<string, string>;
  const project = (quote.project_json ?? {}) as Record<string, string>;
  const budget = (quote.budget_json ?? {}) as Record<string, number>;
  const instr = (quote.payment_instructions_json ?? null) as {
    version?: number;
    method?: string;
    instructions?: string;
    amount_payable_inr?: number;
    deadline?: string | null;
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

  const resolvedLang = await lookupCustomerPreferredLanguage(supabase, quote.customer_id);
  const rawItems = Array.isArray(quote.quotation_items) ? quote.quotation_items : [];
  const pdfBytes = await buildQuotationPdfBuffer({
    lang: resolvedLang,
    quoteRef: quote.quote_ref,
    issuedAt: quote.created_at,
    statusLabel: quote.status,
    paymentStatusLabel:
      quote.status === "payment_instructions_sent"
        ? "PAYMENT INSTRUCTIONS SENT"
        : String(quote.payment_status || "unpaid").toUpperCase(),
    customerName: contact.full_name || "Customer",
    customerEmail: contact.email || user.email || "",
    businessName: business.business_name || "",
    phone: contact.phone || "",
    websiteUrl: business.website_url || "",
    notes: project.notes || "",
    packageName: project.package_name || "STARKVEN Package",
    packageSetupInr: Number(quote.one_time_subtotal_inr || 0),
    packageMonthlyInr: Number(quote.monthly_subtotal_inr || 0),
    addonsOneTimeInr: Number(quote.extras_one_time_inr || 0),
    addonsMonthlyInr: Number(quote.extras_monthly_inr || 0),
    firstPaymentTotalInr: Number(quote.first_month_total_inr || 0),
    recurringMonthlyTotalInr: Number(quote.ongoing_monthly_total_inr || 0),
    adBudgetInr: Number(budget.ad_budget_inr || 0),
    domainFeeInr: Number(budget.domain_fee_inr || 0),
    hostingMonthlyInr: Number(budget.hosting_monthly_inr || 0),
    items: rawItems.map(
      (item: {
        service_name: string;
        service_description?: string;
        billing_type: string;
        quantity: number;
        unit_price_inr: number;
        line_total_inr: number;
      }) => ({
        name: item.service_name,
        description: item.service_description,
        billingType: item.billing_type,
        quantity: Number(item.quantity || 1),
        unitPriceInr: Number(item.unit_price_inr || 0),
        lineTotalInr: Number(item.line_total_inr || 0),
      })
    ),
    paymentInstructions: instr?.instructions
      ? {
          method: instr.method,
          instructions: instr.instructions,
          amountPayableInr: instr.amount_payable_inr,
          deadline: instr.deadline,
          version: instr.version,
          details: instr.details ?? null,
        }
      : null,
  });

  const safeFileName = `STARKVEN-Quotation-${String(quote.quote_ref).replace(/[^A-Z0-9_-]/gi, "")}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeFileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
