import type { SupportedLanguage } from "@/config/locale";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isMissingSchemaError } from "@/lib/supabase/schema-guard";

export interface ContentTranslationOverride {
  entityKey: string;
  title?: string;
  body?: string;
  status: string;
}

export async function fetchReviewedContentTranslations(
  entityType: string,
  locale: SupportedLanguage
): Promise<Map<string, ContentTranslationOverride>> {
  const result = new Map<string, ContentTranslationOverride>();
  if (locale === "en" || locale === "en-US" || locale === "en-GB") {
    return result;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return result;

  try {
    const { data, error } = await supabase
      .from("content_translations")
      .select("entity_key, translated_json, status")
      .eq("entity_type", entityType)
      .eq("locale", locale)
      .in("status", ["complete_reviewed", "partial", "machine_translated_review"]);

    if (error || isMissingSchemaError(error) || !Array.isArray(data)) {
      return result;
    }

    for (const row of data) {
      const translated = (row.translated_json ?? {}) as {
        title?: string;
        body?: string;
      };
      result.set(String(row.entity_key), {
        entityKey: String(row.entity_key),
        title: typeof translated.title === "string" && translated.title.trim() ? translated.title : undefined,
        body: typeof translated.body === "string" && translated.body.trim() ? translated.body : undefined,
        status: String(row.status),
      });
    }
  } catch {
    return result;
  }

  return result;
}
