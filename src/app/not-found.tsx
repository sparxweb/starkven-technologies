import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getServerTranslator } from "@/lib/i18n/server";
import { Container } from "@/components/ui/Container";

export default async function NotFound() {
  const { t } = await getServerTranslator();

  return (
    <section className="py-24 sm:py-32">
      <Container size="narrow">
        <div className="rounded-3xl border border-[#E6E4F0] bg-white p-8 sm:p-12 text-center space-y-5 shadow-xs">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
            404
          </p>
          <h1 className="font-display text-3xl font-bold text-[#111018]">
            {t("system.notFoundTitle")}
          </h1>
          <p className="mx-auto max-w-md text-sm text-[#4A4958]">
            {t("system.notFoundBody")}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#6D28D9] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#5B21B6] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t("common.backToHome")}</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
