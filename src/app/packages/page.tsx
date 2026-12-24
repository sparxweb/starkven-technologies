import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { PackagesSection } from "@/components/marketing/PackagesSection";
import { PackageCalculator } from "@/components/marketing/PackageCalculator";
import { getServerTranslator } from "@/lib/i18n/server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerTranslator();
  return buildPageMetadata({
    title: t("packages.eyebrow"),
    description: t("packages.subheading"),
    path: "/packages",
    lang,
  });
}

export default async function PackagesPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("packages.eyebrow")}
        title={t("packages.heading")}
        description={t("packages.subheading")}
      />
      <PackageCalculator />
      <PackagesSection />
    </>
  );
}
