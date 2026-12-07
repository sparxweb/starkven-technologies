import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { InsightsSection } from "@/components/marketing/InsightsSection";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Insights & Editorial",
  description:
    "Editorial previews from STARKVEN Technologies covering web engineering, organic vs paid Instagram strategy, enquiry automation, and BI.",
};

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
