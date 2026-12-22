"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { Container } from "@/components/ui/Container";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = usePreferences();

  return (
    <section className="py-24 sm:py-32">
      <Container size="narrow">
        <div className="rounded-3xl border border-[#E6E4F0] bg-white p-8 sm:p-12 text-center space-y-5">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
            STARKVEN
          </p>
          <h1 className="font-display text-2xl font-bold text-[#111018]">
            {t("system.errorTitle")}
          </h1>
          <p className="mx-auto max-w-md text-sm text-[#4A4958]">
            {t("system.errorBody")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B21B6] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("system.tryAgainBtn")}</span>
            </button>
            <Link
              href="/"
              className="rounded-full border border-[#D1CCE6] bg-white px-5 py-2.5 text-xs font-semibold text-[#111018] hover:border-[#6D28D9]"
            >
              {t("common.backToHome")}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
