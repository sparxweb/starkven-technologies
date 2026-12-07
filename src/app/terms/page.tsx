import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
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
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("legal.eyebrow")}
        title={t("legal.termsTitle")}
        description={t("legal.termsDesc")}
      />
      <section className="bg-surface py-16 sm:py-20">
        <Container size="narrow">
          <div className="space-y-5 text-sm leading-relaxed text-text-secondary">
            <p>{t("legal.termsP1")}</p>
            <p>{t("legal.termsP2")}</p>
          </div>
        </Container>
      </section>
    </>
  );
}
