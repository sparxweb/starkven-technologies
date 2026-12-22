import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { STARKVEN_CONTACT_EMAIL } from "@/config/site";
import { isSupportedLanguage, type SupportedLanguage } from "@/config/locale";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { sendContactEnquiryEmails } from "@/lib/email/quotations";
import { createAdminNotification } from "@/lib/notifications/service";
import {
  validateContactPayload,
  type ContactFormPayload,
} from "@/lib/validation/contact";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const DUPLICATE_WINDOW_MS = 5 * 60_000;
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

  if (ipHits.size > 200) {
    for (const [key, timestamps] of ipHits.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        ipHits.delete(key);
      } else {
        ipHits.set(key, active);
      }
    }
  }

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

  let body: Partial<ContactFormPayload> & {
    sourcePage?: string;
    preferredLanguage?: string;
  };
  try {
    body = (await request.json()) as Partial<ContactFormPayload> & {
      sourcePage?: string;
      preferredLanguage?: string;
    };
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

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message: `Live enquiry database storage is not configured in this environment. Email ${STARKVEN_CONTACT_EMAIL} directly.`,
      },
      { status: 503 }
    );
  }

  const clean = validation.sanitized;
  const lang: SupportedLanguage = isSupportedLanguage(body.preferredLanguage)
    ? body.preferredLanguage
    : "en";
  const sourcePage =
    typeof body.sourcePage === "string" && body.sourcePage.startsWith("/")
      ? body.sourcePage.slice(0, 80)
      : "/contact";

  // Associate authenticated user if signed in, cleanly without requiring auth
  let customerId: string | null = null;
  try {
    const serverClient = await createSupabaseServerClient();
    if (serverClient) {
      const {
        data: { user },
      } = await serverClient.auth.getUser();
      if (user?.id) customerId = user.id;
    }
  } catch {
    customerId = null;
  }

  const dedupeHash = createHash("sha256")
    .update(
      `${clean.email.toLowerCase()}|${clean.service}|${clean.message.toLowerCase()}`
    )
    .digest("hex")
    .slice(0, 32);

  // Check duplicate submission within the last 5 minutes
  const duplicateSince = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
  const { data: recentDuplicate, error: dupErr } = await adminClient
    .from("contact_enquiries")
    .select("id, created_at")
    .eq("dedupe_hash", dedupeHash)
    .gte("created_at", duplicateSince)
    .limit(1)
    .maybeSingle();

  if (dupErr && isMissingSchemaError(dupErr)) {
    return NextResponse.json(
      {
        ok: false,
        code: "MIGRATION_REQUIRED",
        message: `Enquiry database table requires Migration 010 in Supabase SQL Editor. Please email ${STARKVEN_CONTACT_EMAIL} directly until Migration 010 is applied.`,
      },
      { status: 503 }
    );
  }
  if (dupErr) {
    return NextResponse.json(
      {
        ok: false,
        code: "ENQUIRY_CHECK_FAILED",
        message: "Unable to verify enquiry store right now. Please try again shortly.",
      },
      { status: 500 }
    );
  }

  if (recentDuplicate) {
    return NextResponse.json(
      {
        ok: true,
        duplicate: true,
        enquiryId: recentDuplicate.id,
        message:
          lang === "fr"
            ? "Votre demande identique vient déjà d'être enregistrée. Notre équipe l'examine."
            : "Your enquiry has already been received moments ago. Our team is reviewing it.",
      },
      { status: 200 }
    );
  }

  const { data: inserted, error: insertErr } = await adminClient
    .from("contact_enquiries")
    .insert({
      customer_id: customerId,
      full_name: clean.fullName,
      business_name: clean.businessName,
      email: clean.email.toLowerCase(),
      phone: clean.phone,
      service: clean.service,
      estimated_budget: clean.estimatedBudget,
      package_interested: clean.packageInterested || "Not decided",
      website_url: clean.websiteUrl || "",
      preferred_contact: clean.preferredContact || "Email",
      message: clean.message,
      source_page: sourcePage,
      preferred_language: lang,
      dedupe_hash: dedupeHash,
      status: "new",
    })
    .select("id, created_at")
    .single();

  if (insertErr || !inserted) {
    if (isMissingSchemaError(insertErr)) {
      return NextResponse.json(
        {
          ok: false,
          code: "MIGRATION_REQUIRED",
          message: `Enquiry persistence table requires Migration 010. Email ${STARKVEN_CONTACT_EMAIL} directly.`,
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        code: "ENQUIRY_SAVE_FAILED",
        message: "Unable to save your enquiry right now. Please try again.",
      },
      { status: 500 }
    );
  }

  const [emailOutcomes] = await Promise.all([
    sendContactEnquiryEmails({
      enquiryId: inserted.id,
      fullName: clean.fullName,
      businessName: clean.businessName,
      email: clean.email,
      phone: clean.phone,
      service: clean.service,
      estimatedBudget: clean.estimatedBudget,
      packageInterested: clean.packageInterested,
      message: clean.message,
      lang,
      supabase: adminClient,
    }),
    createAdminNotification(
      {
        eventType: "new_enquiry",
        title: `New Enquiry: ${clean.fullName}`,
        body: `${clean.service} · ${clean.estimatedBudget} (${clean.email})`,
        entityType: "contact_enquiry",
        entityId: inserted.id,
        href: "/admin/leads",
      },
      adminClient
    ),
  ]);

  return NextResponse.json(
    {
      ok: true,
      duplicate: false,
      enquiryId: inserted.id,
      emailStatus: {
        manager: emailOutcomes.manager.status,
        customer: emailOutcomes.customer.status,
      },
      message:
        lang === "fr"
          ? "Votre demande a bien été enregistrée par STARKVEN Technologies."
          : "Your enquiry has been recorded by STARKVEN Technologies.",
    },
    { status: 201 }
  );
}
