import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, business_name, phone, website_url, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { ok: false, code: "QUERY_FAILED", message: error.message },
      { status: 500 }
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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : "";
  const businessName =
    typeof body.businessName === "string" ? body.businessName.trim().slice(0, 140) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 32) : "";
  const websiteUrl =
    typeof body.websiteUrl === "string" ? body.websiteUrl.trim().slice(0, 240) : "";

  const { data: updated, error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      business_name: businessName,
      phone,
      website_url: websiteUrl,
    })
    .eq("id", user.id)
    .select("id, email, full_name, business_name, phone, website_url, role")
    .single();

  if (error) {
    return NextResponse.json(
      { ok: false, code: "UPDATE_FAILED", message: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, profile: updated });
}
