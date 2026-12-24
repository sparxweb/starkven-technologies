import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { recordAdminAuditEvent } from "@/lib/audit/admin-audit";
import { isValidUuid, sanitizeApiErrorMessage, verifySameOriginRequest } from "@/lib/security/api-guards";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, code: auth.code, message: auth.message }, { status: auth.status });
  }

  const [pkgRes, addonRes, priceRes, briefRes] = await Promise.all([
    auth.supabase.from("service_packages").select("*").order("sort_order", { ascending: true }),
    auth.supabase.from("service_addons").select("*").order("sort_order", { ascending: true }),
    auth.supabase.from("package_prices").select("*").order("country_code", { ascending: true }),
    auth.supabase.from("project_briefs").select("*").order("created_at", { ascending: false }).limit(50),
  ]);

  const migrationRequired =
    isMissingSchemaError(pkgRes.error) ||
    isMissingSchemaError(addonRes.error) ||
    isMissingSchemaError(briefRes.error);

  if (migrationRequired) {
    return NextResponse.json({
      ok: true,
      migrationRequired: true,
      packages: [],
      addons: [],
      prices: [],
      briefs: [],
    });
  }

  return NextResponse.json({
    ok: true,
    migrationRequired: false,
    packages: pkgRes.data ?? [],
    addons: addonRes.data ?? [],
    prices: priceRes.data ?? [],
    briefs: briefRes.data ?? [],
  });
}

export async function PATCH(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, code: auth.code, message: auth.message }, { status: auth.status });
  }

  const body = (await request.json().catch(() => ({}))) as {
    entity?: "package" | "addon";
    id?: string;
    setupFeeInr?: number;
    monthlyFeeInr?: number;
    unitPriceInr?: number;
    isActive?: boolean;
    recommended?: boolean;
  };

  if (!isValidUuid(body.id) || (body.entity !== "package" && body.entity !== "addon")) {
    return NextResponse.json({ ok: false, message: "Invalid catalog update payload." }, { status: 400 });
  }

  if (body.entity === "package") {
    const update: Record<string, unknown> = {
      updated_by: auth.profile.id,
      updated_at: new Date().toISOString(),
    };
    if (typeof body.setupFeeInr === "number" && body.setupFeeInr >= 0) {
      update.setup_fee_inr = Math.round(body.setupFeeInr);
    }
    if (typeof body.monthlyFeeInr === "number" && body.monthlyFeeInr >= 0) {
      update.monthly_fee_inr = Math.round(body.monthlyFeeInr);
    }
    if (typeof body.isActive === "boolean") update.is_active = body.isActive;
    if (typeof body.recommended === "boolean") update.recommended = body.recommended;

    const { error } = await auth.supabase.from("service_packages").update(update).eq("id", body.id);
    if (error) {
      return NextResponse.json(
        { ok: false, message: sanitizeApiErrorMessage(error, "Unable to update package.") },
        { status: 400 }
      );
    }

    await recordAdminAuditEvent({
      supabase: auth.supabase,
      actorId: auth.profile.id,
      eventType: "catalog_package_updated",
      resourceType: "service_packages",
      resourceId: body.id,
      actionStatus: "completed",
      summary: `Admin updated package ${body.id}.`,
    });

    return NextResponse.json({ ok: true });
  }

  const addonUpdate: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.unitPriceInr === "number" && body.unitPriceInr >= 0) {
    addonUpdate.unit_price_inr = Math.round(body.unitPriceInr);
  }
  if (typeof body.isActive === "boolean") addonUpdate.is_active = body.isActive;

  const { error } = await auth.supabase.from("service_addons").update(addonUpdate).eq("id", body.id);
  if (error) {
    return NextResponse.json(
      { ok: false, message: sanitizeApiErrorMessage(error, "Unable to update add-on.") },
      { status: 400 }
    );
  }

  await recordAdminAuditEvent({
    supabase: auth.supabase,
    actorId: auth.profile.id,
    eventType: "catalog_addon_updated",
    resourceType: "service_addons",
    resourceId: body.id,
    actionStatus: "completed",
    summary: `Admin updated add-on ${body.id}.`,
  });

  return NextResponse.json({ ok: true });
}
