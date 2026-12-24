import { createHash, randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { isSupportedCountry, isSupportedCurrency, isSupportedLanguage } from "@/config/locale";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { createAdminNotification } from "@/lib/notifications/service";
import { sanitizeApiErrorMessage } from "@/lib/security/api-guards";
import {
  BRIEF_MAX_FILE_BYTES,
  calculateBriefEstimateInr,
  isValidBriefDocumentBytes,
  type BriefAddonSelection,
} from "@/lib/briefs/pricing";

export const runtime = "nodejs";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;
const hits = new Map<string, number[]>();

function isRateLimited(request: Request): boolean {
  const fwd = request.headers.get("x-forwarded-for");
  const ip = (fwd ? fwd.split(",")[0]?.trim() : request.headers.get("x-real-ip")) || "local";
  const now = Date.now();
  const start = now - RATE_WINDOW_MS;
  const recent = (hits.get(ip) ?? []).filter((t) => t > start);
  if (recent.length >= RATE_MAX) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function generateBriefRef(): string {
  const year = new Date().getUTCFullYear();
  return `STV-BRF-${year}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
  if (isRateLimited(request)) {
    return NextResponse.json(
      { ok: false, message: "Too many submissions. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid form submission payload." },
      { status: 400 }
    );
  }

  // Honeypot spam protection
  if (String(formData.get("companyWebsiteConfirm") || "").trim().length > 0) {
    return NextResponse.json({ ok: false, message: "Submission rejected." }, { status: 400 });
  }

  const fullName = String(formData.get("fullName") || "").trim().slice(0, 120);
  const email = String(formData.get("email") || "").trim().toLowerCase().slice(0, 160);
  const companyName = String(formData.get("companyName") || "").trim().slice(0, 140);
  const rawCountry = String(formData.get("countryCode") || "IN").trim().toUpperCase();
  const countryCode = isSupportedCountry(rawCountry) ? rawCountry : "IN";
  const rawLang = String(formData.get("preferredLanguage") || "en").trim();
  const preferredLanguage = isSupportedLanguage(rawLang) ? rawLang : "en";
  const rawCurr = String(formData.get("displayCurrency") || "INR").trim().toUpperCase();
  const displayCurrency = isSupportedCurrency(rawCurr) ? rawCurr : "INR";
  const targetMarket = String(formData.get("targetMarket") || "").trim().slice(0, 160);
  const businessCategory = String(formData.get("businessCategory") || "").trim().slice(0, 120);
  const packageSlug = String(formData.get("packageSlug") || "growth").trim().toLowerCase();
  const budgetRange = String(formData.get("budgetRange") || "").trim().slice(0, 80);
  const timeline = String(formData.get("timeline") || "").trim().slice(0, 80);
  const projectDescription = String(formData.get("projectDescription") || "").trim().slice(0, 3000);
  const additionalRequirements = String(formData.get("additionalRequirements") || "").trim().slice(0, 2000);

  if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json(
      { ok: false, message: "Please provide a valid name and email address." },
      { status: 400 }
    );
  }
  if (projectDescription.length < 15) {
    return NextResponse.json(
      { ok: false, message: "Please describe your project (at least 15 characters)." },
      { status: 400 }
    );
  }

  let parsedAddons: BriefAddonSelection[] = [];
  const rawAddons = String(formData.get("addonsJson") || "[]");
  try {
    const arr = JSON.parse(rawAddons);
    if (Array.isArray(arr)) parsedAddons = arr;
  } catch {
    parsedAddons = [];
  }

  // Server-authoritative recalculation (never trust client-supplied totals)
  const estimate = calculateBriefEstimateInr(packageSlug, parsedAddons);
  if (!estimate) {
    return NextResponse.json(
      { ok: false, message: "Invalid package selected." },
      { status: 400 }
    );
  }

  // Optional PDF/DOCX file validation before touching storage/DB
  const uploaded = formData.get("attachment");
  let validFile: { bytes: Buffer; ext: ".pdf" | ".docx"; mime: string; safeName: string } | null = null;
  if (uploaded instanceof File && uploaded.size > 0) {
    if (uploaded.size > BRIEF_MAX_FILE_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Supporting document must be 10 MB or smaller." },
        { status: 400 }
      );
    }
    const lowerName = uploaded.name.toLowerCase();
    const ext = lowerName.endsWith(".pdf")
      ? ".pdf"
      : lowerName.endsWith(".docx")
        ? ".docx"
        : null;
    if (!ext) {
      return NextResponse.json(
        { ok: false, message: "Only PDF and DOCX supporting documents are allowed." },
        { status: 400 }
      );
    }
    const expectedMime =
      ext === ".pdf"
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const buf = Buffer.from(await uploaded.arrayBuffer());
    if (!isValidBriefDocumentBytes(ext, buf)) {
      return NextResponse.json(
        { ok: false, message: "Uploaded file content does not match a valid PDF or DOCX document." },
        { status: 400 }
      );
    }
    validFile = {
      bytes: buf,
      ext,
      mime: expectedMime,
      safeName: uploaded.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120),
    };
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message: "Database storage is not configured in this environment.",
      },
      { status: 503 }
    );
  }

  let customerId: string | null = null;
  try {
    const serverClient = await createSupabaseServerClient();
    if (serverClient) {
      const { data: { user } } = await serverClient.auth.getUser();
      if (user?.id) customerId = user.id;
    }
  } catch {
    customerId = null;
  }

  const dedupeHash = createHash("sha256")
    .update(`${email}|${estimate.packageSlug}|${projectDescription.toLowerCase()}`)
    .digest("hex")
    .slice(0, 32);

  const dupSince = new Date(Date.now() - 5 * 60_000).toISOString();
  const { data: existing, error: dupErr } = await adminClient
    .from("project_briefs")
    .select("id, brief_ref")
    .eq("dedupe_hash", dedupeHash)
    .gte("created_at", dupSince)
    .limit(1)
    .maybeSingle();

  if (dupErr && isMissingSchemaError(dupErr)) {
    return NextResponse.json(
      {
        ok: false,
        code: "MIGRATION_REQUIRED",
        message: "Apply supabase/migrations/018_blueprint_catalog_and_briefs.sql in Supabase SQL Editor to enable project brief persistence.",
      },
      { status: 503 }
    );
  }
  if (dupErr) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(dupErr, "Unable to verify brief submission.") },
      { status: 500 }
    );
  }
  if (existing) {
    return NextResponse.json({
      ok: true,
      duplicate: true,
      briefRef: existing.brief_ref,
      estimate,
      message: "Your identical project brief was already received moments ago.",
    });
  }

  const briefRef = generateBriefRef();
  const { data: inserted, error: insertErr } = await adminClient
    .from("project_briefs")
    .insert({
      brief_ref: briefRef,
      customer_id: customerId,
      full_name: fullName,
      email,
      company_name: companyName,
      country_code: countryCode,
      preferred_language: preferredLanguage,
      display_currency: displayCurrency,
      target_market: targetMarket,
      business_category: businessCategory,
      package_slug: estimate.packageSlug,
      addons_json: estimate.resolvedAddons,
      server_setup_total_inr: estimate.setupTotalInr,
      server_monthly_total_inr: estimate.monthlyTotalInr,
      budget_range: budgetRange,
      timeline,
      project_description: projectDescription,
      additional_requirements: additionalRequirements,
      status: "new",
      dedupe_hash: dedupeHash,
    })
    .select("id, brief_ref")
    .single();

  if (insertErr || !inserted) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(insertErr, "Unable to save project brief.") },
      { status: 500 }
    );
  }

  let fileUploaded = false;
  if (validFile) {
    const storagePath = `briefs/${briefRef}/${randomUUID()}${validFile.ext}`;
    const { error: uploadErr } = await adminClient.storage
      .from("payment-assets")
      .upload(storagePath, validFile.bytes, {
        contentType: validFile.mime,
        upsert: false,
      });

    if (!uploadErr) {
      const { error: metaErr } = await adminClient.from("project_brief_files").insert({
        brief_id: inserted.id,
        storage_bucket: "payment-assets",
        storage_path: storagePath,
        original_filename: validFile.safeName,
        mime_type: validFile.mime,
        file_size_bytes: validFile.bytes.length,
      });
      fileUploaded = !metaErr;
    } else {
      console.warn("[api/briefs] Document upload failed:", uploadErr.message.slice(0, 120));
    }
  }

  await createAdminNotification(
    {
      eventType: "new_project_brief",
      title: `New Project Brief: ${briefRef}`,
      body: `${fullName} · ${estimate.packageName} (${countryCode}/${displayCurrency})`,
      entityType: "project_brief",
      entityId: inserted.id,
      href: "/admin/leads",
    },
    adminClient
  );

  return NextResponse.json(
    {
      ok: true,
      duplicate: false,
      briefRef: inserted.brief_ref,
      fileUploaded,
      estimate,
      message: "Project brief submitted successfully.",
    },
    { status: 201 }
  );
}
