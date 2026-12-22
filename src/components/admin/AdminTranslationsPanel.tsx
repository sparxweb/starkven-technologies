"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Languages, Loader2 } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/config/locale";
import { usePreferences } from "@/components/providers/PreferencesProvider";

interface TranslationRow {
  id: string;
  entity_type: string;
  entity_key: string;
  locale: string;
  source_snapshot?: { text?: string };
  translated_json?: { title?: string; body?: string };
  status: string;
  updated_at: string;
}

export function AdminTranslationsPanel() {
  const { locale: uiLocale, t } = usePreferences();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [providerConfigured, setProviderConfigured] = useState(false);
  const [rows, setRows] = useState<TranslationRow[]>([]);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [entityType, setEntityType] = useState("service");
  const [entityKey, setEntityKey] = useState("websites");
  const [targetLocale, setTargetLocale] = useState("ar");
  const [sourceText, setSourceText] = useState("");
  const [translatedTitle, setTranslatedTitle] = useState("");
  const [translatedBody, setTranslatedBody] = useState("");
  const [status, setStatus] = useState("complete_reviewed");

  async function refreshTranslations() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/translations");
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        migrationRequired?: boolean;
        providerConfigured?: boolean;
        translations?: TranslationRow[];
      };
      if (!res.ok || !json.ok) {
        setMessage({
          type: "err",
          text: json.message || "Unable to load translation overrides.",
        });
        return;
      }
      setMigrationRequired(Boolean(json.migrationRequired));
      setProviderConfigured(Boolean(json.providerConfigured));
      setRows(json.translations ?? []);
    } catch {
      setMessage({ type: "err", text: "Network error loading translation overrides." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/translations")
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          ok?: boolean;
          message?: string;
          migrationRequired?: boolean;
          providerConfigured?: boolean;
          translations?: TranslationRow[];
        } | null;
        return { ok: res.ok, json };
      })
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json?.ok) {
          setMessage({
            type: "err",
            text: json?.message || "Unable to load localized database overrides.",
          });
          return;
        }
        setMigrationRequired(Boolean(json.migrationRequired));
        setProviderConfigured(Boolean(json.providerConfigured));
        setRows(json.translations ?? []);
      })
      .catch(() => {
        if (active) {
          setMessage({ type: "err", text: "Network error loading translation overrides." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/translations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType,
          entityKey,
          locale: targetLocale,
          sourceText,
          translatedTitle,
          translatedBody,
          status,
        }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setMessage({ type: "err", text: json.message || "Failed to save translation." });
      } else {
        setMessage({ type: "ok", text: "Localized override saved cleanly." });
        await refreshTranslations();
      }
    } catch {
      setMessage({ type: "err", text: "Network error saving translation override." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E6E4F0] bg-white p-6 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-[#6D28D9]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-[#111018]">
              {t("admin.translationsTitle")}
            </h2>
            <p className="text-[#4A4958]">{t("admin.translationsSubtitle")}</p>
          </div>
        </div>
        <span className="rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-3 py-1 font-mono text-[10px] text-[#4A4958]">
          Provider API:{" "}
          {providerConfigured ? "Configured" : "Not configured (Manual review mode)"}
        </span>
      </div>

      {migrationRequired ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
          Dynamic database translation overrides require applying Migration 010 (`content_translations`). Static reviewed EN/FR dictionaries continue working cleanly.
        </p>
      ) : (
        <>
          <form
            onSubmit={handleSave}
            className="grid gap-3 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 sm:grid-cols-2"
          >
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            >
              <option value="service">service</option>
              <option value="package">package</option>
              <option value="faq">faq</option>
              <option value="page">page</option>
            </select>
            <input
              type="text"
              required
              value={entityKey}
              onChange={(e) => setEntityKey(e.target.value)}
              placeholder="Entity slug / key (e.g. websites)"
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            />
            <select
              value={targetLocale}
              onChange={(e) => setTargetLocale(e.target.value)}
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.code})
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2"
            >
              <option value="complete_reviewed">complete_reviewed</option>
              <option value="partial">partial</option>
              <option value="draft">draft</option>
              <option value="machine_translated_review">machine_translated_review</option>
            </select>
            <input
              type="text"
              value={translatedTitle}
              onChange={(e) => setTranslatedTitle(e.target.value)}
              placeholder="Translated Title"
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2 sm:col-span-2"
            />
            <input
              type="text"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Original English Source Snapshot (preserved)"
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2 sm:col-span-2"
            />
            <textarea
              rows={2}
              value={translatedBody}
              onChange={(e) => setTranslatedBody(e.target.value)}
              placeholder="Translated Body Copy"
              className="rounded-lg border border-[#D1CCE6] bg-white px-3 py-2 sm:col-span-2"
            />
            <div className="sm:col-span-2 flex items-center justify-between gap-3">
              {message ? (
                <span className={message.type === "ok" ? "text-emerald-700" : "text-red-700"}>
                  {message.text}
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#6D28D9] px-5 py-2 font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Translation Override"}
              </button>
            </div>
          </form>

          {loading ? (
            <div className="flex items-center gap-2 text-[#4A4958]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>{t("common.loading")}</span>
            </div>
          ) : rows.length > 0 ? (
            <ul className="space-y-2">
              {rows.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-[#111018]">
                      [{r.locale}] {r.entity_type}:{r.entity_key} — {r.translated_json?.title || "(body only)"}
                    </p>
                    <p className="text-[11px] text-[#4A4958] line-clamp-1">
                      {r.translated_json?.body}
                    </p>
                  </div>
                  <div className="text-end font-mono text-[10px]">
                    <span className="rounded-full bg-[#F4F0FF] px-2 py-0.5 font-semibold text-[#6D28D9]">
                      {r.status}
                    </span>
                    <p className="mt-0.5 text-[#717082]">
                      {new Date(r.updated_at).toLocaleDateString(uiLocale)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#4A4958]">No dynamic database translation overrides saved yet.</p>
          )}
        </>
      )}
    </div>
  );
}
