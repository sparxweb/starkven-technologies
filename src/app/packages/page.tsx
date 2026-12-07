import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { PackagesSection } from "@/components/marketing/PackagesSection";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Packages & Pricing",
  description:
    "Compare STARKVEN Launch, STARKVEN Growth, and STARKVEN Gold packages with transparent setup fees, monthly retainers, and scope disclosures.",
};

export default async function PackagesPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("packages.eyebrow")}
        title={t("packages.heading")}
        description={t("packages.subheading")}
      />
      <PackagesSection />
    </>
  );
}
