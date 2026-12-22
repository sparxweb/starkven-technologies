import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import {
  lookupCustomerPreferredLanguage,
  sendQuotationSubmissionEmails,
} from "@/lib/email/quotations";
import {
  createAdminNotification,
  createCustomerNotification,
} from "@/lib/notifications/service";
import { validatePortalProjectRequest } from "@/lib/validation/portal-request";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

function formatRequestDbError(error: {
  code?: string;
  message?: string;
}) {
  const code = error.code ?? "UNKNOWN";
  const msg = (error.message ?? "").toLowerCase();

  if (code === "PGRST202" || code === "42883" || msg.includes("create_v1_quotation_atomic")) {
    return {
      status: 503,
      code: "MIGRATION_REQUIRED",
      message:
        "Quotation workflow migration 006 is required. Please execute supabase/migrations/006_v1_quotation_billing_and_invoices.sql in Supabase SQL Editor.",
    };
  }

  if (code === "PGRST205" || msg.includes("could not find the table")) {
    return {
      status: 503,
      code: "MIGRATION_REQUIRED",
      message:
        "Project requests database tables are not initialized yet. Please run supabase/migrations/001_phase3_customer_portal.sql in Supabase SQL Editor.",
    };
  }

  if (code === "PGRST204" || (msg.includes("column") && msg.includes("schema cache"))) {
    return {
      status: 503,
      code: "MIGRATION_REQUIRED",
      message:
        "Project requests database schema is out of date. Please run the pending Supabase migration.",
    };
  }

  if (code === "42501") {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      message:
        "Database permissions for project requests are not granted yet. Please verify table grants and RLS policies.",
    };
  }

  if (code === "23503" || code === "23514") {
    return {
      status: 400,
      code: "CONSTRAINT_VIOLATION",
      message: "Submitted project request values did not match database constraints.",
    };
  }

  return {
    status: 500,
    code: "REQUEST_DB_ERROR",
    message: "Unable to save project request right now. Please try again.",
  };
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message: "Supabase backend credentials are not configured.",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json(
      { ok: false, code: "EMAIL_NOT_VERIFIED", message: "Email verification required." },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("project_requests")
    .select("*, project_request_items(*)")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[portal/requests GET]", {
      userId: user.id,
      code: error.code,
      message: error.message,
    });
    const mapped = formatRequestDbError(error);
    return NextResponse.json(
      { ok: false, code: mapped.code, message: mapped.message },
      { status: mapped.status }
    );
  }

  return NextResponse.json({ ok: true, requests: data ?? [] });
}

export async function POST(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message:
          "Supabase backend credentials are not configured in this environment. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to persist project requests.",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, code: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json(
      { ok: false, code: "EMAIL_NOT_VERIFIED", message: "Email verification required." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const validation = validatePortalProjectRequest((body ?? {}) as Record<string, unknown>);
  if (!validation.valid || !validation.sanitized) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Please review the highlighted fields.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  const {
    packageId,
    adBudgetInr,
    adBudgetNote,
    fullName,
    email,
    businessName,
    phone,
    websiteUrl,
    notes,
    idempotencyKey,
    status,
    estimate,
  } = validation.sanitized;

  const quoteRef = `SVQ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${randomBytes(3).toString("hex").toUpperCase()}`;

  const atomicPayload = {
    status,
    idempotency_key: idempotencyKey,
    quote_ref: quoteRef,
    package_id: packageId,
    package_name: estimate.packageName,
    setup_fee_inr: estimate.setupFeeInr,
    monthly_fee_inr: estimate.monthlyFeeInr,
    package_setup_fee_inr: estimate.packageSetupFeeInr,
    package_monthly_fee_inr: estimate.packageMonthlyFeeInr,
    addons_one_time_inr: estimate.addonsOneTimeInr,
    addons_monthly_inr: estimate.addonsMonthlyInr,
    first_payment_total_inr: estimate.firstPaymentTotalInr,
    recurring_monthly_total_inr: estimate.recurringMonthlyTotalInr,
    ad_budget_inr: adBudgetInr,
    ad_budget_note: adBudgetNote,
    requires_custom_quotation: estimate.requiresCustomQuotation,
    business_name: businessName,
    phone,
    website_url: websiteUrl,
    notes,
    contact_json: {
      full_name: fullName,
      email,
      phone,
    },
    business_json: {
      business_name: businessName,
      website_url: websiteUrl,
    },
    project_json: {
      package_id: packageId,
      package_name: estimate.packageName,
      notes,
      requires_custom_quotation: estimate.requiresCustomQuotation,
    },
    budget_json: {
      ad_budget_inr: adBudgetInr,
      ad_budget_note: adBudgetNote,
      domain_fee_inr: estimate.domainFeeInr,
      hosting_monthly_inr: estimate.hostingMonthlyInr,
    },
    items: estimate.selectedItems.map((item) => ({
      category: item.category,
      item_key: item.key,
      item_label: item.quantity > 1 ? `${item.label} × ${item.quantity}` : item.label,
      service_name: item.label,
      service_description: item.description,
      billing_type: item.billingType,
      pricing_status: item.pricingStatus,
      quantity: item.quantity,
      unit_price_inr: item.unitPriceInr,
      setup_fee_inr: item.lineOneTimeInr,
      monthly_fee_inr: item.lineMonthlyInr,
      line_total_inr: item.lineTotalInr,
    })),
  };

  const { data: rpcResult, error: rpcError } = await supabase.rpc(
    "create_v1_quotation_atomic",
    { p_payload: atomicPayload }
  );

  if (rpcError || !rpcResult) {
    console.error("[portal/requests POST atomic]", {
      userId: user.id,
      code: rpcError?.code,
      message: rpcError?.message,
    });
    const mapped = formatRequestDbError(rpcError ?? {});
    return NextResponse.json(
      {
        ok: false,
        code: mapped.code,
        message: mapped.message,
      },
      { status: mapped.status }
    );
  }

  const resultObj = rpcResult as {
    duplicate?: boolean;
    request?: { id: string } | null;
    quotation?: {
      id: string;
      customer_id?: string;
      quote_ref: string;
      created_at?: string;
      one_time_subtotal_inr?: number;
      monthly_subtotal_inr?: number;
      extras_one_time_inr?: number;
      extras_monthly_inr?: number;
      first_month_total_inr?: number;
      ongoing_monthly_total_inr?: number;
      contact_json?: { full_name?: string; email?: string; phone?: string };
      business_json?: { business_name?: string; website_url?: string };
      project_json?: { package_name?: string; notes?: string };
      budget_json?: { ad_budget_inr?: number };
    } | null;
    items?: Array<{
      service_name: string;
      service_description?: string;
      billing_type: string;
      quantity: number;
      unit_price_inr: number;
      line_total_inr: number;
    }>;
  };

  let emailStatus: {
    manager: { status: string; recipient: string; error: string | null };
    client: { status: string; recipient: string; error: string | null };
  } | null = null;

  if (status === "submitted" && !resultObj.duplicate && resultObj.quotation) {
    const savedQuote = resultObj.quotation;
    const savedContact = savedQuote.contact_json ?? {};
    const savedBusiness = savedQuote.business_json ?? {};
    const savedProject = savedQuote.project_json ?? {};
    const savedBudget = savedQuote.budget_json ?? {};

    const savedEstimate = {
      ...estimate,
      packageName: savedProject.package_name || estimate.packageName,
      packageSetupFeeInr: Number(savedQuote.one_time_subtotal_inr ?? estimate.packageSetupFeeInr),
      packageMonthlyFeeInr: Number(savedQuote.monthly_subtotal_inr ?? estimate.packageMonthlyFeeInr),
      addonsOneTimeInr: Number(savedQuote.extras_one_time_inr ?? estimate.addonsOneTimeInr),
      addonsMonthlyInr: Number(savedQuote.extras_monthly_inr ?? estimate.addonsMonthlyInr),
      firstPaymentTotalInr: Number(savedQuote.first_month_total_inr ?? estimate.firstPaymentTotalInr),
      recurringMonthlyTotalInr: Number(savedQuote.ongoing_monthly_total_inr ?? estimate.recurringMonthlyTotalInr),
      adBudgetInr: Number(savedBudget.ad_budget_inr ?? adBudgetInr),
    };

    const customerId = savedQuote.customer_id || user.id;
    const customerLang = await lookupCustomerPreferredLanguage(supabase, customerId);

    const outcomes = await sendQuotationSubmissionEmails(
      {
        quotationId: savedQuote.id,
        customerId,
        quoteRef: savedQuote.quote_ref || quoteRef,
        submittedAtIso: savedQuote.created_at || new Date().toISOString(),
        fullName: savedContact.full_name || fullName,
        email: savedContact.email || email,
        businessName: savedBusiness.business_name ?? businessName,
        phone: savedContact.phone ?? phone,
        websiteUrl: savedBusiness.website_url ?? websiteUrl,
        notes: savedProject.notes ?? notes,
        estimate: savedEstimate,
        savedItems: Array.isArray(resultObj.items) ? resultObj.items : undefined,
        lang: customerLang,
      },
      supabase
    );
    emailStatus = {
      manager: {
        status: outcomes.manager.status,
        recipient: outcomes.manager.recipient,
        error: outcomes.manager.error,
      },
      client: {
        status: outcomes.client.status,
        recipient: outcomes.client.recipient,
        error: outcomes.client.error,
      },
    };

    await Promise.all([
      createAdminNotification(
        {
          eventType: "new_quotation",
          title: `New Quotation (${savedQuote.quote_ref || quoteRef})`,
          body: `${savedContact.full_name || fullName} requested ${savedEstimate.packageName} (First payment ₹${savedEstimate.firstPaymentTotalInr.toLocaleString("en-IN")}).`,
          entityType: "quotation",
          entityId: savedQuote.id,
          href: `/admin/quotations/${savedQuote.id}`,
        },
        supabase
      ),
      createCustomerNotification(
        {
          customerId: user.id,
          eventType: "quotation_submitted",
          title: `Quotation ${savedQuote.quote_ref || quoteRef} received`,
          body: `Your request for ${savedEstimate.packageName} has been logged. Review PDF and track status here.`,
          href: `/portal/requests/${savedQuote.id}`,
        },
        supabase
      ),
    ]);
  }

  return NextResponse.json(
    {
      ok: true,
      duplicate: Boolean(resultObj.duplicate),
      request: resultObj.request ?? null,
      quotation: resultObj.quotation ?? null,
      items: resultObj.items ?? [],
      estimate,
      emailStatus,
    },
    { status: resultObj.duplicate ? 200 : 201 }
  );
}
