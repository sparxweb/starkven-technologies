import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { validatePortalProjectRequest } from "@/lib/validation/portal-request";

function formatRequestDbError(error: {
  code?: string;
  message?: string;
}) {
  const code = error.code ?? "UNKNOWN";
  const msg = (error.message ?? "").toLowerCase();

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
    businessName,
    phone,
    websiteUrl,
    notes,
    status,
    estimate,
  } = validation.sanitized;

  const { data: createdRequest, error: insertError } = await supabase
    .from("project_requests")
    .insert({
      customer_id: user.id,
      package_id: packageId,
      package_name: estimate.packageName,
      status,
      setup_fee_inr: estimate.setupFeeInr,
      monthly_fee_inr: estimate.monthlyFeeInr,
      ad_budget_inr: adBudgetInr,
      ad_budget_note: adBudgetNote,
      requires_custom_quotation: estimate.requiresCustomQuotation,
      business_name: businessName,
      phone,
      website_url: websiteUrl,
      notes,
    })
    .select("*")
    .single();

  if (insertError || !createdRequest) {
    console.error("[portal/requests POST insert]", {
      userId: user.id,
      code: insertError?.code,
      message: insertError?.message,
    });
    const mapped = formatRequestDbError(insertError ?? {});
    return NextResponse.json(
      {
        ok: false,
        code: mapped.code,
        message: mapped.message,
      },
      { status: mapped.status }
    );
  }

  if (estimate.selectedItems.length > 0) {
    const itemsToInsert = estimate.selectedItems.map((item) => ({
      request_id: createdRequest.id,
      customer_id: user.id,
      category: item.category,
      item_key: item.key,
      item_label: item.quantity > 1 ? `${item.label} × ${item.quantity}` : item.label,
      pricing_status: item.pricingStatus,
      setup_fee_inr: item.lineOneTimeInr,
      monthly_fee_inr: item.lineMonthlyInr,
    }));

    const { error: itemsError } = await supabase
      .from("project_request_items")
      .insert(itemsToInsert);

    if (itemsError) {
      console.error("[portal/requests POST items]", {
        userId: user.id,
        requestId: createdRequest.id,
        code: itemsError.code,
        message: itemsError.message,
      });
      return NextResponse.json(
        {
          ok: false,
          code: "ITEMS_INSERT_FAILED",
          message: "Unable to save additional scope items for this request.",
        },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(
    {
      ok: true,
      request: createdRequest,
      estimate,
    },
    { status: 201 }
  );
}
