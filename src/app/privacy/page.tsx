import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/config/site";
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
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("legal.eyebrow")}
        title={t("legal.privacyTitle")}
        description={t("legal.privacyDesc")}
      />
      <section className="bg-surface py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-5 text-sm leading-relaxed text-text-secondary">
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
          </div>
        </Container>
      </section>
    </>
  );
}
