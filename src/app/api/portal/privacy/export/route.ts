import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";

export const runtime = "nodejs";

/**
 * DPDP Act (India) / GDPR (EU) self-service personal data export endpoint.
 * Strictly returns ONLY records owned by the verified authenticated user.
 */
export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "Backend service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ ok: false, message: "Authentication required." }, { status: 401 });
  }
  if (!isEmailVerifiedUser(user)) {
    return NextResponse.json({ ok: false, message: "Email verification required." }, { status: 403 });
  }

  const [profileRes, requestsRes, quotationsRes, invoicesRes, notifRes, briefsRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id, email, full_name, business_name, phone, website_url, country_code, country_name, preferred_language, preferred_currency, timezone, created_at, updated_at"
        )
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("project_requests")
        .select("id, reference_code, package_slug, status, estimated_total_inr, notes, created_at")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("quotation_requests")
        .select("id, quote_ref, status, payment_status, final_total_inr, created_at")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("invoices")
        .select("id, invoice_number, status, total_amount_inr, issued_at")
        .eq("customer_id", user.id)
        .order("issued_at", { ascending: false }),
      supabase
        .from("customer_notifications")
        .select("id, event_type, title, body, read_at, created_at")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("project_briefs")
        .select(
          "id, brief_ref, company_name, country_code, preferred_language, display_currency, package_slug, server_setup_total_inr, server_monthly_total_inr, status, created_at"
        )
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

  const exportPayload = {
    schemaVersion: "1.0",
    exportedAtIso: new Date().toISOString(),
    legalBasis: "India DPDP Act 2023 / EU GDPR Article 15 & 20 Data Portability",
    account: {
      id: user.id,
      email: user.email ?? null,
      emailVerified: true,
    },
    profile: profileRes.error ? null : profileRes.data,
    projectRequests: requestsRes.error ? [] : (requestsRes.data ?? []),
    quotations: quotationsRes.error ? [] : (quotationsRes.data ?? []),
    invoices: invoicesRes.error ? [] : (invoicesRes.data ?? []),
    projectBriefs: isMissingSchemaError(briefsRes.error) || briefsRes.error ? [] : (briefsRes.data ?? []),
    notifications: notifRes.error ? [] : (notifRes.data ?? []),
    notice:
      "Payment verification tokens, internal admin audit notes, and other users' records are excluded by design.",
  };

  const safeDate = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="starkven-my-data-${safeDate}.json"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
