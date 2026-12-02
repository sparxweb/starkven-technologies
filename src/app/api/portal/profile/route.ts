import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isEmailVerifiedUser } from "@/lib/supabase/config";
import {
  getCountryByCode,
  isSupportedCountry,
  isSupportedCurrency,
  isSupportedLanguage,
} from "@/config/locale";

function formatProfileDbError(error: {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}) {
  const code = error.code ?? "UNKNOWN";
  const msg = (error.message ?? "").toLowerCase();

  if (code === "PGRST205" || msg.includes("could not find the table")) {
    return {
      status: 503,
      code: "MIGRATION_REQUIRED",
      message:
        "Database table public.profiles does not exist yet. Run supabase/migrations/003_complete_profiles_and_preferences.sql in your Supabase SQL Editor.",
    };
  }

  if (
    code === "PGRST204" ||
    (msg.includes("column") && (msg.includes("does not exist") || msg.includes("schema cache")))
  ) {
    return {
      status: 503,
      code: "MIGRATION_REQUIRED",
      message:
        "Regional preference columns are missing from public.profiles. Run supabase/migrations/003_complete_profiles_and_preferences.sql in your Supabase SQL Editor.",
    };
  }

  if (code === "23514") {
    return {
      status: 400,
      code: "CONSTRAINT_VIOLATION",
      message:
        "Selected language or currency failed database check constraint. Run supabase/migrations/003_complete_profiles_and_preferences.sql to update constraints.",
    };
  }

  if (code === "42501") {
    const detail = error.message ? ` (${code}: ${error.message})` : ` (${code})`;
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      message: `Permission denied for public.profiles${detail}`,
    };
  }

  const detail = error.message ? ` (${code}: ${error.message})` : ` (${code})`;

  return {
    status: 500,
    code: "UPDATE_FAILED",
    message: `Unable to save profile preferences.${detail}`,
    supabaseError: {
      code: error.code ?? null,
      message: error.message ?? null,
      details: error.details ?? null,
      hint: error.hint ?? null,
    },
  };
}

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, code: "BACKEND_NOT_CONFIGURED", message: "Supabase not configured." },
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

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, business_name, phone, website_url, country_code, country_name, preferred_language, preferred_currency, timezone, role, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[portal/profile GET]", {
      operation: "select_profile",
      userId: user.id,
      table: "public.profiles",
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    const mapped = formatProfileDbError(error);
    return NextResponse.json(
      { ok: false, code: mapped.code, message: mapped.message },
      { status: mapped.status }
    );
  }

  return NextResponse.json({ ok: true, profile });
}

export async function PATCH(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, code: "BACKEND_NOT_CONFIGURED", message: "Supabase not configured." },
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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, string> = {};

  if ("fullName" in body || "businessName" in body || "phone" in body || "websiteUrl" in body) {
    if (typeof body.fullName === "string") {
      updatePayload.full_name = body.fullName.trim().slice(0, 120);
    }
    if (typeof body.businessName === "string") {
      updatePayload.business_name = body.businessName.trim().slice(0, 140);
    }
    if (typeof body.phone === "string") {
      updatePayload.phone = body.phone.trim().slice(0, 32);
    }
    if (typeof body.websiteUrl === "string") {
      updatePayload.website_url = body.websiteUrl.trim().slice(0, 240);
    }
  }

  if (
    "countryCode" in body ||
    "preferredLanguage" in body ||
    "preferredCurrency" in body ||
    "timezone" in body
  ) {
    if ("countryCode" in body) {
      if (!isSupportedCountry(body.countryCode)) {
        return NextResponse.json(
          { ok: false, code: "INVALID_COUNTRY", message: "Please select a valid ISO country code." },
          { status: 400 }
        );
      }
      const country = getCountryByCode(body.countryCode);
      updatePayload.country_code = country.code;
      updatePayload.country_name = country.name;
    }

    if ("preferredLanguage" in body) {
      if (!isSupportedLanguage(body.preferredLanguage)) {
        return NextResponse.json(
          { ok: false, code: "INVALID_LANGUAGE", message: "Unsupported website language." },
          { status: 400 }
        );
      }
      updatePayload.preferred_language = body.preferredLanguage;
    }

    if ("preferredCurrency" in body) {
      if (!isSupportedCurrency(body.preferredCurrency)) {
        return NextResponse.json(
          { ok: false, code: "INVALID_CURRENCY", message: "Unsupported display currency." },
          { status: 400 }
        );
      }
      updatePayload.preferred_currency = body.preferredCurrency;
    }

    if ("timezone" in body) {
      const tz = typeof body.timezone === "string" ? body.timezone.trim().slice(0, 80) : "";
      if (!tz) {
        return NextResponse.json(
          { ok: false, code: "INVALID_TIMEZONE", message: "Please select a valid timezone." },
          { status: 400 }
        );
      }
      updatePayload.timezone = tz;
    }
  }

  if (Object.keys(updatePayload).length === 0) {
    return NextResponse.json(
      { ok: false, code: "NO_FIELDS", message: "No valid profile fields provided." },
      { status: 400 }
    );
  }

  const { data: existingProfile, error: lookupError } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, business_name, phone, website_url, country_code, country_name, preferred_language, preferred_currency, timezone, role"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (lookupError) {
    console.error("[portal/profile PATCH lookup]", {
      operation: "select_existing_profile",
      userId: user.id,
      table: "public.profiles",
      code: lookupError.code,
      message: lookupError.message,
      details: lookupError.details,
      hint: lookupError.hint,
    });
    const mapped = formatProfileDbError(lookupError);
    return NextResponse.json(
      { ok: false, code: mapped.code, message: mapped.message, supabaseError: lookupError },
      { status: mapped.status }
    );
  }

  const selectColumns =
    "id, email, full_name, business_name, phone, website_url, country_code, country_name, preferred_language, preferred_currency, timezone, role, created_at, updated_at";

  let updated;
  let error;

  if (existingProfile) {
    const result = await supabase
      .from("profiles")
      .update(updatePayload)
      .eq("id", user.id)
      .select(selectColumns)
      .single();
    updated = result.data;
    error = result.error;
  } else {
    const metaFullName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim().slice(0, 120)
        : "";
    const metaBusinessName =
      typeof user.user_metadata?.business_name === "string"
        ? user.user_metadata.business_name.trim().slice(0, 140)
        : "";

    const insertRow = {
      id: user.id,
      email: user.email ?? "",
      full_name: updatePayload.full_name ?? metaFullName,
      business_name: updatePayload.business_name ?? metaBusinessName,
      phone: updatePayload.phone ?? "",
      website_url: updatePayload.website_url ?? "",
      country_code: updatePayload.country_code ?? "IN",
      country_name: updatePayload.country_name ?? "India",
      preferred_language: updatePayload.preferred_language ?? "en",
      preferred_currency: updatePayload.preferred_currency ?? "INR",
      timezone: updatePayload.timezone ?? "Asia/Kolkata",
      role: "customer",
    };

    const result = await supabase
      .from("profiles")
      .upsert(insertRow, { onConflict: "id" })
      .select(selectColumns)
      .single();
    updated = result.data;
    error = result.error;
  }

  if (error) {
    console.error("[portal/profile PATCH]", {
      operation: existingProfile ? "update_profile" : "upsert_new_profile",
      userId: user.id,
      table: "public.profiles",
      fields: Object.keys(updatePayload),
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });
    const mapped = formatProfileDbError(error);
    return NextResponse.json(
      { ok: false, code: mapped.code, message: mapped.message, supabaseError: error },
      { status: mapped.status }
    );
  }

  return NextResponse.json({ ok: true, profile: updated });
}
