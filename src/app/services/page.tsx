import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ServicesSection } from "@/components/marketing/ServicesSection";
import { PackagesSection } from "@/components/marketing/PackagesSection";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore STARKVEN Version 1 services: Business Website Development, Instagram Content & Reels/YouTube Shorts, X (Twitter) Content, and Instagram Advertising Management.",
};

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
