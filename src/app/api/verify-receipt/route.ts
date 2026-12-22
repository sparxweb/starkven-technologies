import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  hashVerificationToken,
  isValidSecretTokenFormat,
  isValidVerificationIdFormat,
} from "@/lib/payments/receipt-authenticity";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const verifyIpHits = new Map<string, number[]>();

function isVerifyRateLimited(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = (forwarded ? forwarded.split(",")[0]?.trim() : request.headers.get("x-real-ip")) || "local";
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (verifyIpHits.size > 500) {
    for (const [k, ts] of verifyIpHits.entries()) {
      const active = ts.filter((t) => t > windowStart);
      if (active.length === 0) verifyIpHits.delete(k);
      else verifyIpHits.set(k, active);
    }
  }

  const recent = (verifyIpHits.get(ip) ?? []).filter((t) => t > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    verifyIpHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  verifyIpHits.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  if (isVerifyRateLimited(request)) {
    return NextResponse.json(
      { ok: false, message: "Too many verification attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    receiptNumber?: string;
    verificationToken?: string;
  };

  const receiptNumber =
    typeof body.receiptNumber === "string" ? body.receiptNumber.trim().toUpperCase() : "";
  const verificationToken =
    typeof body.verificationToken === "string" ? body.verificationToken.trim().toUpperCase() : "";

  if (!isValidVerificationIdFormat(receiptNumber) || !isValidSecretTokenFormat(verificationToken)) {
    return NextResponse.json(
      {
        ok: true,
        verified: false,
        status: "NOT_VERIFIED",
        message: "Receipt number or verification token format is invalid.",
      },
      { status: 200 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, message: "Verification service temporarily unavailable." },
      { status: 503 }
    );
  }

  const tokenHash = hashVerificationToken(verificationToken);
  const { data, error } = await supabase.rpc("verify_receipt_by_number_and_hash", {
    p_receipt_number: receiptNumber,
    p_token_hash: tokenHash,
  });

  if (error || !data || typeof data !== "object") {
    return NextResponse.json(
      {
        ok: true,
        verified: false,
        status: "NOT_VERIFIED",
        message: "Receipt could not be verified against STARKVEN records.",
      },
      { status: 200 }
    );
  }

  const res = data as {
    verified?: boolean;
    status?: "VERIFIED" | "REVOKED" | "NOT_VERIFIED";
    receipt_number?: string;
    issuing_organization?: string;
    issue_date?: string;
    payment_status?: string;
    amount_received_inr?: number;
    currency?: string;
  };

  return NextResponse.json({
    ok: true,
    verified: Boolean(res.verified),
    status: res.status || "NOT_VERIFIED",
    receiptNumber: res.receipt_number ?? null,
    issuingOrganization: res.issuing_organization ?? null,
    issueDate: res.issue_date ?? null,
    paymentStatus: res.payment_status ?? null,
    amountReceivedInr: res.amount_received_inr ?? null,
    currency: res.currency ?? null,
  });
}
