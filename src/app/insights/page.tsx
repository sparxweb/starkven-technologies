import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { InsightsSection } from "@/components/marketing/InsightsSection";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("insights.eyebrow"),
    description: t("insights.desc"),
    path: "/insights",
    lang,
  });
}

export default async function InsightsPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("insights.eyebrow")}
        title={t("insights.title")}
        description={t("insights.desc")}
      />
      <InsightsSection />
    </>
  );
}
