import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("faq.eyebrow"),
    description: t("faq.desc"),
    path: "/faq",
    lang,
  });
}

export default async function FaqPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("faq.eyebrow")}
        title={t("faq.title")}
        description={t("faq.desc")}
      />
      <GrowthSection showAllFaqs />
    </>
  );
}
