import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { getTermsSections } from "@/config/legal";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("legal.termsTitle"),
    description: t("legal.termsDesc"),
    path: "/terms",
    lang,
  });
}

export default async function TermsPage() {
  const { lang, t } = await getServerTranslator();
  const { lastUpdated, sections } = getTermsSections(lang);

  return (
    <>
      <PageHeader
        eyebrow={t("legal.eyebrow")}
        title={t("legal.termsTitle")}
        description={t("legal.termsDesc")}
      />
      <section className="bg-surface py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-6 text-sm leading-relaxed text-text-secondary">
            <p className="font-mono text-xs text-text-muted">
              {t("legal.lastUpdatedLabel")}: {lastUpdated}
            </p>
            <p>{t("legal.termsP1")}</p>
            <p>{t("legal.termsP2")}</p>

            <div className="space-y-6 pt-4 border-t border-border-subtle">
              {sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="rounded-2xl border border-border-subtle bg-white p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-text-primary">
                      {section.title}
                    </h2>
                    {section.needsLegalReview ? (
                      <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-900">
                        {t("legal.needsReviewTag")}
                      </span>
                    ) : null}
                  </div>
                  {section.body.map((paragraph, idx) => (
                    <p key={idx} className="text-sm text-text-secondary">
                      {paragraph}
                    </p>
                  ))}
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
