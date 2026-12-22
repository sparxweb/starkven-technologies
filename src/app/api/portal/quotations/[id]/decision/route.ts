import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import {
  isValidUuid,
  sanitizeApiErrorMessage,
  verifySameOriginRequest,
} from "@/lib/security/api-guards";
import {
  createAdminNotification,
  createCustomerNotification,
} from "@/lib/notifications/service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, code: "BACKEND_NOT_CONFIGURED", message: "Backend unavailable." },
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

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", message: "Invalid quotation identifier." },
      { status: 400 }
    );
  }
  const body = (await request.json().catch(() => ({}))) as {
    decision?: string;
    note?: string;
  };

  const decision = typeof body.decision === "string" ? body.decision.trim().toLowerCase() : "";
  if (decision !== "approved" && decision !== "rejected") {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", message: "Decision must be approved or rejected." },
      { status: 400 }
    );
  }

  const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) : "";

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "customer_respond_quotation",
    {
      p_quotation_id: id,
      p_decision: decision,
      p_note: note,
    }
  );

  if (rpcError || !rpcData) {
    if (isMissingSchemaError(rpcError)) {
      return NextResponse.json(
        {
          ok: false,
          code: "MIGRATION_REQUIRED",
          message:
            "Quotation response requires applying Migration 010 (customer_respond_quotation RPC).",
        },
        { status: 503 }
      );
    }

    const msg = sanitizeApiErrorMessage(rpcError, "Unable to record quotation decision.");
    const status = msg.toLowerCase().includes("not found")
      ? 404
      : msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("cannot")
        ? 409
        : 400;

    return NextResponse.json({ ok: false, message: msg }, { status });
  }

  const quotation = (rpcData as { quotation?: Record<string, unknown> }).quotation as
    | {
        id: string;
        quote_ref: string;
        status: string;
        customer_decision?: string;
      }
    | undefined;

  const quoteRef = quotation?.quote_ref || id;

  await Promise.all([
    createAdminNotification(
      {
        eventType: decision === "approved" ? "quotation_approved" : "quotation_rejected",
        title:
          decision === "approved"
            ? `Quotation Approved (${quoteRef})`
            : `Quotation Declined (${quoteRef})`,
        body:
          decision === "approved"
            ? "Customer accepted quotation scope and is ready for verified payment instructions."
            : note || "Customer declined the quotation.",
        entityType: "quotation",
        entityId: id,
        href: `/admin/quotations/${id}`,
      },
      supabase
    ),
    createCustomerNotification(
      {
        customerId: user.id,
        eventType: decision === "approved" ? "quotation_approved" : "quotation_rejected",
        title:
          decision === "approved"
            ? `Quotation ${quoteRef} approved`
            : `Quotation ${quoteRef} declined`,
        body:
          decision === "approved"
            ? "Your approval was recorded. STARKVEN will proceed with verified payment instructions if not yet issued."
            : "Your response was recorded cleanly in your portal history.",
        href: `/portal/requests/${id}`,
      },
      supabase
    ),
  ]);

  return NextResponse.json({ ok: true, quotation });
}
