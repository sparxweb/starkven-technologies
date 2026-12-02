import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { validatePortalProjectRequest } from "@/lib/validation/portal-request";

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
    return NextResponse.json(
      { ok: false, code: "QUERY_FAILED", message: error.message },
      { status: 500 }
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
    return NextResponse.json(
      {
        ok: false,
        code: "INSERT_FAILED",
        message: insertError?.message ?? "Unable to save project request.",
      },
      { status: 500 }
    );
  }

  if (estimate.selectedItems.length > 0) {
    const itemsToInsert = estimate.selectedItems.map((item) => ({
      request_id: createdRequest.id,
      customer_id: user.id,
      category: item.category,
      item_key: item.key,
      item_label: item.label,
      pricing_status: item.pricingStatus,
      setup_fee_inr: null,
      monthly_fee_inr: null,
    }));

    const { error: itemsError } = await supabase
      .from("project_request_items")
      .insert(itemsToInsert);

    if (itemsError) {
      return NextResponse.json(
        {
          ok: false,
          code: "ITEMS_INSERT_FAILED",
          message: itemsError.message,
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
