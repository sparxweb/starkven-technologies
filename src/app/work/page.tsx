import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { WorkSection } from "@/components/marketing/WorkSection";
import { ContactSection } from "@/components/marketing/ContactSection";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Work & Concept Demonstrations",
  description:
    "Explore STARKVEN's internal projects and concept demonstrations across real estate, education, hospitality, lead management, BI, and AI support.",
};

export default async function WorkPage() {
  const { t } = await getServerTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("work.eyebrow")}
        title={t("work.title")}
        description={t("work.desc")}
      />
      <WorkSection showViewAll={false} />
      <ContactSection />
    </>
  );
}
