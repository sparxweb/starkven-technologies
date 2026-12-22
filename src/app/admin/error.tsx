"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { language } = usePreferences();
  const isFr = language === "fr";

  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-red-50 p-2.5 text-red-700">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-red-700">
            {isFr ? "Console Administrateur" : "Admin Console"}
          </p>
          <h1 className="font-display text-xl font-bold text-[#111018]">
            {isFr
              ? "Impossible de charger cette section d’administration"
              : "Unable to load this admin view"}
          </h1>
          <p className="text-sm leading-relaxed text-[#4A4958]">
            {isFr
              ? "Une erreur inattendue ou un problème d’accès à la base de données est survenu. Réessayez ou consultez l’état des migrations dans Paramètres."
              : "An unexpected error or database access issue occurred while loading this view. Try again or inspect migration status in Settings."}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B21B6] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isFr ? "Réessayer" : "Try again"}</span>
        </button>

        <Link
          href="/admin/settings"
          className="inline-flex items-center rounded-full border border-[#D1CCE6] bg-white px-5 py-2.5 text-xs font-semibold text-[#111018] hover:border-[#6D28D9] hover:text-[#6D28D9]"
        >
          {isFr ? "Ouvrir Paramètres" : "Open Settings"}
        </Link>

        <Link
          href="/admin"
          className="inline-flex items-center rounded-full border border-[#E6E4F0] bg-[#FAF9FE] px-5 py-2.5 text-xs font-semibold text-[#4A4958] hover:text-[#111018]"
        >
          {isFr ? "Retour au tableau de bord" : "Back to Overview"}
        </Link>
      </div>
    </div>
  );
}
