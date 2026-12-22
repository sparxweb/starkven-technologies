import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminContext } from "@/lib/auth/admin";
import { isSupportedLanguage } from "@/config/locale";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";
import { verifySameOriginRequest } from "@/lib/security/api-guards";

const VALID_STATUSES = new Set([
  "complete_reviewed",
  "machine_translated_review",
  "partial",
  "draft",
]);

export async function GET() {
  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const { data, error } = await auth.supabase
    .from("content_translations")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(200);

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json({
        ok: true,
        migrationRequired: true,
        providerConfigured: Boolean(process.env.TRANSLATION_PROVIDER_API_KEY?.trim()),
        translations: [],
      });
    }
    return NextResponse.json(
      { ok: false, message: "Failed to load translations." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    migrationRequired: false,
    providerConfigured: Boolean(process.env.TRANSLATION_PROVIDER_API_KEY?.trim()),
    translations: data ?? [],
  });
}

export async function PUT(request: Request) {
  const csrf = verifySameOriginRequest(request);
  if (!csrf.ok) return csrf.response;

  const auth = await requireAdminContext();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      { status: auth.status }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    entityType?: string;
    entityKey?: string;
    locale?: string;
    sourceText?: string;
    translatedTitle?: string;
    translatedBody?: string;
    status?: string;
    requestProviderTranslation?: boolean;
  };

  if (body.requestProviderTranslation) {
    const hasProvider = Boolean(process.env.TRANSLATION_PROVIDER_API_KEY?.trim());
    if (!hasProvider) {
      return NextResponse.json(
        {
          ok: false,
          code: "TRANSLATION_PROVIDER_NOT_CONFIGURED",
          message:
            "Automated translation provider is not configured (TRANSLATION_PROVIDER_API_KEY missing). Enter manual reviewed translation instead.",
        },
        { status: 503 }
      );
    }
  }

  const entityType = String(body.entityType ?? "").trim().slice(0, 60);
  const entityKey = String(body.entityKey ?? "").trim().slice(0, 120);
  const locale = String(body.locale ?? "").trim();
  const status = String(body.status ?? "complete_reviewed").trim();
  const sourceText = String(body.sourceText ?? "").trim().slice(0, 4000);
  const translatedTitle = String(body.translatedTitle ?? "").trim().slice(0, 240);
  const translatedBody = String(body.translatedBody ?? "").trim().slice(0, 6000);

  if (!entityType || !entityKey || !isSupportedLanguage(locale)) {
    return NextResponse.json(
      { ok: false, message: "Valid entity type, entity key, and target locale are required." },
      { status: 400 }
    );
  }
  if (!VALID_STATUSES.has(status)) {
    return NextResponse.json(
      { ok: false, message: "Invalid translation coverage status." },
      { status: 400 }
    );
  }
  if (!translatedTitle && !translatedBody) {
    return NextResponse.json(
      { ok: false, message: "Enter translated title or body content before saving." },
      { status: 400 }
    );
  }

  const sourceHash = createHash("sha256").update(sourceText || entityKey).digest("hex").slice(0, 16);

  const { data, error } = await auth.supabase
    .from("content_translations")
    .upsert(
      {
        entity_type: entityType,
        entity_key: entityKey,
        locale,
        source_locale: "en",
        source_hash: sourceHash,
        source_snapshot: { text: sourceText },
        translated_json: { title: translatedTitle, body: translatedBody },
        status,
        updated_by: auth.user.id,
      },
      { onConflict: "entity_type,entity_key,locale" }
    )
    .select("*")
    .single();

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json(
        { ok: false, code: "MIGRATION_REQUIRED", message: "Apply Migration 010 to store DB translations." },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: false, message: "Unable to save translation record." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, translation: data });
}
