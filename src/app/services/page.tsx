import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { PackagesSection } from "@/components/marketing/PackagesSection";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("services.eyebrow"),
    description: t("services.desc"),
    path: "/services",
    lang,
  });
}

export default async function ServicesPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("services.eyebrow")}
        title={t("services.title")}
        description={t("services.desc")}
      />
      <ServicesSection />
      <PackagesSection />
    </>
  );
}
