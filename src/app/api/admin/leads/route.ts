import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";

export async function GET(request: Request) {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status")?.trim().toLowerCase() || "all";

  let query = auth.supabase
    .from("contact_enquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json({
        ok: true,
        migrationRequired: true,
        leads: [],
      });
    }
    return NextResponse.json(
      { ok: false, message: "Unable to query contact enquiries." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    migrationRequired: false,
    leads: data ?? [],
  });
}
