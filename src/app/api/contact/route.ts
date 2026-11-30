import { NextRequest, NextResponse } from "next/server";
import {
  validateContactPayload,
  type ContactFormPayload,
} from "@/lib/validation/contact";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        message:
          "Too many enquiry attempts from this network. Please wait a minute and try again.",
      },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let body: Partial<ContactFormPayload>;
  try {
    body = (await request.json()) as Partial<ContactFormPayload>;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_JSON",
        message: "Invalid request payload. Please check your submission and retry.",
      },
      { status: 400 }
    );
  }

  // Honeypot anti-spam trap
  if (
    typeof body.companyWebsiteConfirm === "string" &&
    body.companyWebsiteConfirm.trim().length > 0
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "SPAM_REJECTED",
        message: "Submission rejected by spam protection.",
      },
      { status: 400 }
    );
  }

  const validation = validateContactPayload(body);
  if (!validation.valid) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Please correct the highlighted fields and try again.",
        errors: validation.errors,
      },
      { status: 400 }
    );
  }

  // Honest backend check: verify whether Supabase or email transport is configured
  const hasSupabaseBackend = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const hasEmailTransport = Boolean(process.env.RESEND_API_KEY);

  if (!hasSupabaseBackend && !hasEmailTransport) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message:
          "Your enquiry passed validation, but live database storage is not enabled yet (scheduled for Phase 3 Supabase integration). Please use the pre-filled email draft button below so your request reaches our team directly.",
        serverRecalculatedEstimate: validation.recalculatedEstimate,
      },
      { status: 503 }
    );
  }

  // Future Phase 3 persistence hook goes here once Supabase tables & RLS exist
  return NextResponse.json(
    {
      ok: false,
      code: "BACKEND_NOT_CONFIGURED",
      message:
        "Enquiry persistence table is pending Phase 3 migration. Please use the email draft fallback below.",
      serverRecalculatedEstimate: validation.recalculatedEstimate,
    },
    { status: 503 }
  );
}
