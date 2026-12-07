import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { GrowthSection } from "@/components/marketing/GrowthSection";
import { getServerTranslator } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about STARKVEN pricing, Instagram ad budgets, domain ownership, hosting, revisions, delivery timelines, and automation limits.",
};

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
