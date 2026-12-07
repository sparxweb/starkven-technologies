import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import { getPaymentGatewayConfigStatus } from "@/lib/payments/gateway";

export async function GET() {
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

  return NextResponse.json({
    ok: true,
    gateway: getPaymentGatewayConfigStatus(),
  });
}

export async function POST(request: Request) {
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

  const body = (await request.json().catch(() => ({}))) as {
    quotationId?: string;
  };
  const quotationId = typeof body.quotationId === "string" ? body.quotationId.trim() : "";

  if (!quotationId) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", message: "quotationId is required." },
      { status: 400 }
    );
  }

  const { data: quote, error: quoteErr } = await supabase
    .from("quotation_requests")
    .select("*")
    .eq("id", quotationId)
    .eq("customer_id", user.id)
    .maybeSingle();

  if (quoteErr || !quote) {
    return NextResponse.json(
      { ok: false, code: "NOT_FOUND", message: "Quotation not found." },
      { status: 404 }
    );
  }

  if (quote.payment_status === "paid" || quote.payment_status === "verified_paid" || quote.status === "paid") {
    return NextResponse.json(
      { ok: false, code: "ALREADY_PAID", message: "This quotation is already confirmed paid." },
      { status: 409 }
    );
  }

  if (quote.status === "cancelled" || quote.status === "REJECTED" || quote.status === "EXPIRED") {
    return NextResponse.json(
      { ok: false, code: "INVALID_STATE", message: "This quotation is no longer payable." },
      { status: 409 }
    );
  }

  if (quote.quote_valid_until && String(quote.quote_valid_until) < new Date().toISOString().slice(0, 10)) {
    return NextResponse.json(
      { ok: false, code: "QUOTATION_EXPIRED", message: "This quotation has expired." },
      { status: 409 }
    );
  }

  const gateway = getPaymentGatewayConfigStatus();
  if (!gateway.configured) {
    return NextResponse.json(
      {
        ok: false,
        code: "GATEWAY_NOT_CONFIGURED",
        gateway,
        message: gateway.message,
      },
      { status: 503 }
    );
  }

  const instructions = (quote.payment_instructions_json ?? {}) as {
    amount_payable_inr?: number;
  };
  const payableInr = Math.round(
    Number(instructions.amount_payable_inr ?? quote.first_month_total_inr ?? 0)
  );

  if (!Number.isFinite(payableInr) || payableInr <= 0) {
    return NextResponse.json(
      {
        ok: false,
        code: "AMOUNT_NOT_QUOTED",
        message: "A verified payable total is required before initiating online payment.",
      },
      { status: 400 }
    );
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
    /\/$/,
    ""
  );

  if (gateway.provider === "razorpay") {
    const keyId = process.env.RAZORPAY_KEY_ID!.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: payableInr * 100,
        currency: "INR",
        receipt: quote.quote_ref,
        notes: {
          quotation_id: quote.id,
          quote_ref: quote.quote_ref,
          customer_id: user.id,
        },
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "GATEWAY_ORDER_FAILED",
          message: `Razorpay order creation failed (HTTP ${response.status}).`,
        },
        { status: 502 }
      );
    }

    const order = (await response.json()) as { id: string; amount: number; currency: string };
    return NextResponse.json({
      ok: true,
      provider: "razorpay",
      keyId,
      orderId: order.id,
      amountInr: payableInr,
      amountPaise: order.amount,
      currency: order.currency || "INR",
    });
  }

  if (gateway.provider === "stripe") {
    const secretKey = process.env.STRIPE_SECRET_KEY!.trim();
    const form = new URLSearchParams({
      mode: "payment",
      success_url: `${siteUrl}/portal/requests/${quote.id}?payment=success`,
      cancel_url: `${siteUrl}/portal/requests/${quote.id}?payment=cancelled`,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "inr",
      "line_items[0][price_data][unit_amount]": String(payableInr * 100),
      "line_items[0][price_data][product_data][name]": `STARKVEN Technologies — ${quote.quote_ref}`,
      "metadata[quotation_id]": quote.id,
      "metadata[quote_ref]": quote.quote_ref,
      "metadata[customer_id]": user.id,
    });

    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "GATEWAY_ORDER_FAILED",
          message: `Stripe checkout session creation failed (HTTP ${response.status}).`,
        },
        { status: 502 }
      );
    }

    const session = (await response.json()) as { id: string; url?: string };
    return NextResponse.json({
      ok: true,
      provider: "stripe",
      sessionId: session.id,
      checkoutUrl: session.url ?? null,
      amountInr: payableInr,
      currency: "INR",
    });
  }

  return NextResponse.json(
    { ok: false, code: "GATEWAY_NOT_CONFIGURED", gateway, message: gateway.message },
    { status: 503 }
  );
}
