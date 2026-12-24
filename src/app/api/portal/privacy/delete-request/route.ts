import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { createAdminNotification } from "@/lib/notifications/service";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

export const runtime = "nodejs";

/**
 * DPDP Act (India) / GDPR (EU) account erasure request endpoint.
 * Logs an auditable request for manual review so legally required billing/invoice records
 * are retained appropriately while personal profile data is scheduled for erasure.
 */
export async function POST(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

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

  const body = (await request.json().catch(() => ({}))) as {
    confirmEmail?: string;
    reason?: string;
  };

  const confirmEmail = typeof body.confirmEmail === "string" ? body.confirmEmail.trim().toLowerCase() : "";
  if (!user.email || confirmEmail !== user.email.toLowerCase()) {
    return NextResponse.json(
      { ok: false, message: "Please type your exact account email address to confirm your erasure request." },
      { status: 400 }
    );
  }

  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
  const requestRef = `STV-DEL-${new Date().getUTCFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;

  await createAdminNotification(
    {
      eventType: "privacy_deletion_request",
      title: `Data Deletion Request: ${requestRef}`,
      body: `Customer ${user.email} (${user.id}) requested DPDP/GDPR account deletion.${reason ? ` Reason: ${reason}` : ""}`,
      entityType: "profile",
      entityId: user.id,
      href: `/admin/clients/${user.id}`,
    },
    supabase
  );

  return NextResponse.json(
    {
      ok: true,
      requestRef,
      status: "pending_manual_review",
      message:
        "Your data deletion request has been logged for compliance review. Legally required invoice/tax records may be retained as required by law.",
    },
    { status: 202 }
  );
}
