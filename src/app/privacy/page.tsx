import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/config/site";
import { getPrivacyPolicySections } from "@/config/legal";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("legal.privacyTitle"),
    description: t("legal.privacyDesc"),
    path: "/privacy",
    lang,
  });
}

export default async function PrivacyPage() {
  const { lang, t } = await getServerTranslator();
  const { lastUpdated, sections } = getPrivacyPolicySections(lang);

  return (
    <>
      <PageHeader
        eyebrow={t("legal.eyebrow")}
        title={t("legal.privacyTitle")}
        description={t("legal.privacyDesc")}
      />
      <section className="bg-surface py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-6 text-sm leading-relaxed text-text-secondary">
            <p className="font-mono text-xs text-text-muted">
              {t("legal.lastUpdatedLabel")}: {lastUpdated}
            </p>
            <p>{t("legal.privacyP1")}</p>
            <p>
              {t("legal.privacyP2")}{" "}
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="text-accent hover:underline"
              >
                {SITE_CONFIG.email}
              </a>
              .
            </p>

            <div className="space-y-6 pt-4 border-t border-border-subtle">
              {sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="rounded-2xl border border-border-subtle bg-white p-5 space-y-2.5"
                >
                  <h2 className="font-display text-base font-bold text-text-primary">
                    {section.title}
                  </h2>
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
